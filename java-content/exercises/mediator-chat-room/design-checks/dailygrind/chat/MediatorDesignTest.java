package dailygrind.chat;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MediatorDesignTest {
    @Test
    @DisplayName("a Member holds no reference to another Member")
    void membersDoNotKnowEachOther() {
        for (Field field : Member.class.getDeclaredFields()) {
            assertFalse(
                    field.getGenericType().getTypeName().contains(Member.class.getName()),
                    "Member." + field.getName() + " refers to other members; members should only know the room");
        }
    }

    @Test
    @DisplayName("only the room delivers messages: Member never calls receive")
    void onlyTheRoomDelivers() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Member.class);
        noClasses()
                .that().haveSimpleName("Member")
                .should().callMethod(Member.class, "receive", String.class)
                .because("a member hands every message to the ChatRoom, which decides who receives it")
                .check(classes);
    }

    @Test
    @DisplayName("ChatRoom keeps its members private")
    void roomFieldsArePrivate() {
        for (Field field : ChatRoom.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), "Make ChatRoom." + field.getName() + " private");
        }
    }
}
