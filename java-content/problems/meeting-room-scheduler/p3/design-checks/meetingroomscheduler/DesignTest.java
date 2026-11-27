package meetingroomscheduler;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.util.NavigableMap;
import meetingroomscheduler.strategy.RoomSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("MeetingScheduler depends only on the RoomSelector interface, never on a concrete selector")
    void schedulerNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("MeetingScheduler")
                .should().dependOnClassesThat().implement(RoomSelector.class)
                .because("Main chooses the room rule and injects it, so a new rule never edits MeetingScheduler")
                .check(schedulerClasses());
    }

    @Test
    @DisplayName("Meetings are kept sorted by start time in a NavigableMap, such as a TreeMap")
    void meetingsAreKeptSorted() {
        boolean sorted = schedulerClasses().stream()
                .filter(c -> !c.getName().matches(TESTS))
                .flatMap(c -> c.getFields().stream())
                .anyMatch(f -> f.getRawType().isAssignableTo(NavigableMap.class));
        assertTrue(sorted, "Keep each room's meetings in a TreeMap keyed by start time, so a clash check"
                + " looks at the meetings just before and just after a slot instead of every meeting");
    }

    @Test
    @DisplayName("No class in meetingroomscheduler has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("meetingroomscheduler..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("bookings change only through MeetingScheduler's methods")
                .allowEmptyShould(true)
                .check(schedulerClasses());
    }

    private static JavaClasses schedulerClasses() {
        return new ClassFileImporter().importPackages("meetingroomscheduler");
    }
}
