package chess;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import chess.command.Command;
import chess.model.Piece;
import chess.model.Position;
import chess.service.Game;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("chess");

    @Test
    @DisplayName("pieces keep only final fields, so one piece object can stand on many squares")
    void piecesAreImmutable() {
        classes()
                .that().areAssignableTo(Piece.class)
                .should().haveOnlyFinalFields()
                .because("Board.parse shares one piece object between squares, so a piece must never change")
                .check(classes);
    }

    @Test
    @DisplayName("no piece stores its own square: the board passes it in")
    void piecesDoNotStoreTheirSquare() {
        fields()
                .that().areDeclaredInClassesThat().areAssignableTo(Piece.class)
                .should().notHaveRawType(Position.class)
                .because("the same pawn object can stand on eight squares at once, so only the board knows where it is")
                .allowEmptyShould(true)
                .check(classes);
    }

    @Test
    @DisplayName("Game keeps every field private")
    void gameFieldsArePrivate() {
        for (Field field : Game.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Game may change the board and the turn");
        }
    }

    @Test
    @DisplayName("MoveCommand in chess.command implements Command")
    void moveCommandIsACommand() {
        try {
            Class<?> type = Class.forName("chess.command.MoveCommand");
            assertTrue(Command.class.isAssignableFrom(type), "MoveCommand should implement chess.command.Command");
        } catch (ClassNotFoundException e) {
            fail("Create a class named MoveCommand in package chess.command that implements Command");
        }
    }

    @Test
    @DisplayName("Game keeps its history as commands it can undo")
    void gameUsesCommands() {
        classes()
                .that().haveSimpleName("Game")
                .should().dependOnClassesThat().areAssignableTo(Command.class)
                .because("each move is a command, so undo is one call on the last one")
                .check(classes);
    }
}
