package matchingengine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noFields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noMethods;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import matchingengine.book.OrderBook;
import matchingengine.engine.MatchingEngine;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("no field or method uses double or float, so prices stay exact whole ticks")
    void noFloatingPoint() {
        JavaClasses classes = new ClassFileImporter().importPackages("matchingengine");
        noFields().should().haveRawType(double.class).orShould().haveRawType(float.class)
                .orShould().haveRawType(Double.class).orShould().haveRawType(Float.class)
                .because("prices are whole ticks in a long: a double cannot even hold 0.1 exactly")
                .check(classes);
        noMethods().should().haveRawReturnType(double.class).orShould().haveRawReturnType(float.class)
                .orShould().haveRawReturnType(Double.class).orShould().haveRawReturnType(Float.class)
                .because("prices and quantities are whole numbers, so no method should return a double")
                .check(classes);
    }

    @Test
    @DisplayName("OrderBook keeps every field private")
    void orderBookFieldsArePrivate() {
        for (Field field : OrderBook.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the book may change its price levels");
        }
    }

    @Test
    @DisplayName("MatchingEngine keeps every field private")
    void engineFieldsArePrivate() {
        for (Field field : MatchingEngine.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the engine may reach a symbol's book");
        }
    }
}
