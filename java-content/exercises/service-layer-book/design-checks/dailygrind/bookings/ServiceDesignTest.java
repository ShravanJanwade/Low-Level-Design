package dailygrind.bookings;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ServiceDesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("dailygrind.bookings");

    @Test
    @DisplayName("BookingService asks FloorPlan to choose the table")
    void asksTheFloorPlan() {
        classes()
                .that().haveSimpleName("BookingService")
                .should().callMethod(FloorPlan.class, "bestTableFor", int.class, Set.class)
                .because("the seating rule already lives in FloorPlan; the service's job is to ask for it")
                .check(classes);
    }

    @Test
    @DisplayName("BookingService never reads a table's seats: the seating rule stays in Table and FloorPlan")
    void leavesTheRuleAlone() {
        noClasses()
                .that().haveSimpleName("BookingService")
                .should().callMethod(Table.class, "seats")
                .because("a service that compares seats is redoing the floor plan's work, and the two copies will drift")
                .check(classes);
    }

    @Test
    @DisplayName("BookingService depends on the interfaces, not on InMemoryBookingRepository or LargePartyDeposit")
    void dependsOnInterfaces() {
        noClasses()
                .that().haveSimpleName("BookingService")
                .should().dependOnClassesThat().haveNameMatching(".*\\.(InMemoryBookingRepository|LargePartyDeposit)")
                .because("the driver chooses the storage and the deposit rule; the service only uses what it is given")
                .check(classes);
    }

    @Test
    @DisplayName("BookingService keeps no state of its own: every field is private and final")
    void stateless() {
        for (Field field : BookingService.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    field.getName() + " should be private and final; keep the details of one booking in local variables");
        }
    }
}
