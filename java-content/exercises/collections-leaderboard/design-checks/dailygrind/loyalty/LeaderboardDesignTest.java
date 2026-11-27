package dailygrind.loyalty;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.PriorityQueue;
import java.util.TreeMap;
import java.util.TreeSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class LeaderboardDesignTest {
    @Test
    @DisplayName("Leaderboard ranks with a PriorityQueue, a TreeMap or a TreeSet")
    void ranksWithAnOrderedCollection() {
        JavaClasses imported = new ClassFileImporter().importPackagesOf(Leaderboard.class);
        classes()
                .that().haveSimpleName("Leaderboard")
                .should().dependOnClassesThat().belongToAnyOf(PriorityQueue.class, TreeMap.class, TreeSet.class)
                .because("an ordered collection keeps the ranking without sorting a list by hand")
                .check(imported);
    }

    @Test
    @DisplayName("Leaderboard's fields are private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : Leaderboard.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make the field " + field.getName() + " private and final");
        }
    }
}
