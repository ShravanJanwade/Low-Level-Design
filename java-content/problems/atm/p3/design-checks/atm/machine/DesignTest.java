package atm.machine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("atm");

    @Test
    @DisplayName("Dates come only from the bank's Clock")
    void datesComeFromTheClock() {
        noClasses()
                .that().haveNameNotMatching(TESTS)
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(LocalDate.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .because("the tests move a clock across midnight to start a new day")
                .check(CLASSES);
    }

    @Test
    @DisplayName("The ATM talks to the bank only through the Bank interface")
    void onlyTheBankInterface() {
        noClasses()
                .that().resideInAPackage("atm.machine..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().haveSimpleName("InMemoryBank")
                .orShould().dependOnClassesThat().haveSimpleName("Account")
                .because("any bank can stand behind the interface, and the tests pass one of their own")
                .check(CLASSES);
    }

    @Test
    @DisplayName("Atm keeps its session in a state object, not in flags or a status field")
    void theSessionLivesInStates() {
        for (Field field : Atm.class.getDeclaredFields()) {
            assertNotEquals(boolean.class, field.getType(), field.getName() + " is a flag: let a state object decide what is allowed");
            assertNotEquals(Boolean.class, field.getType(), field.getName() + " is a flag: let a state object decide what is allowed");
            assertNotEquals(AtmStatus.class, field.getType(), field.getName() + " stores the status: ask the current state object for it");
        }
    }

    @Test
    @DisplayName("Each NoteDispenser knows only its own notes and the next link in the chain")
    void eachLinkKnowsOnlyTheNext() {
        int links = 0;
        for (Field field : NoteDispenser.class.getDeclaredFields()) {
            Class<?> type = field.getType();
            assertFalse(Collection.class.isAssignableFrom(type) || Map.class.isAssignableFrom(type) || type.isArray(),
                    field.getName() + " holds many things: a link knows one denomination and the next link, not the whole chain");
            if (type == NoteDispenser.class) {
                links++;
            }
        }
        assertEquals(1, links, "a link needs exactly one field for the next link");
    }

    @Test
    @DisplayName("No class in atm.machine has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("atm.machine..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("the session belongs to the ATM, and callers use its methods")
                .allowEmptyShould(true)
                .check(CLASSES);
    }
}
