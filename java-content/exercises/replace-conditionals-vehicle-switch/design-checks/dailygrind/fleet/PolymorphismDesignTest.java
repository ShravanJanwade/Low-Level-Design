package dailygrind.fleet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PolymorphismDesignTest {
    private static final List<String> KINDS = List.of("Bike", "Scooter", "Van");

    private static Class<?> kind(String name) {
        try {
            return Class.forName("dailygrind.fleet." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + name + " in package dailygrind.fleet");
        }
    }

    private static String simpleName(Vehicle vehicle) {
        return vehicle.getClass().getSimpleName();
    }

    private static void assertNoMember(Class<?> type, String name, String message) {
        for (Method method : type.getDeclaredMethods()) {
            assertNotEquals(name, method.getName(), message);
        }
        for (Field field : type.getDeclaredFields()) {
            assertNotEquals(name, field.getName(), message);
        }
    }

    @Test
    @DisplayName("Vehicle is abstract: an abstract class or an interface")
    void vehicleIsAbstract() {
        assertTrue(
                Modifier.isAbstract(Vehicle.class.getModifiers()),
                "Make Vehicle abstract, with one abstract method for each switch");
    }

    @Test
    @DisplayName("Bike, Scooter and Van are each a kind of Vehicle")
    void eachKindIsAVehicle() {
        for (String name : KINDS) {
            assertTrue(Vehicle.class.isAssignableFrom(kind(name)), name + " should extend Vehicle");
        }
    }

    @Test
    @DisplayName("Vehicles builds a Bike, a Scooter and a Van")
    void factoryBuildsEachKind() {
        assertEquals("Bike", simpleName(Vehicles.bike()), "bike() should return a Bike");
        assertEquals("Scooter", simpleName(Vehicles.scooter()), "scooter() should return one");
        assertEquals("Van", simpleName(Vehicles.van(1)), "van(racks) should return a Van");
        assertEquals("Van", simpleName(Vehicles.fromCode("VAN", 1)), "VAN should build a Van");
    }

    @Test
    @DisplayName("Vehicle no longer carries a type code")
    void noTypeCode() {
        assertNoMember(
                Vehicle.class,
                "vehicleType",
                "Delete vehicleType from Vehicle: each subclass already knows what it is");
    }

    @Test
    @DisplayName("Only Van knows about racks")
    void onlyVanKnowsRacks() {
        assertNoMember(
                Vehicle.class,
                "racks",
                "Move racks from Vehicle into Van: bikes and scooters have no racks");
    }

    @Test
    @DisplayName("Dispatcher and CostReport depend on Vehicle, not on Bike, Scooter or Van")
    void callersDependOnVehicleOnly() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Vehicle.class);
        noClasses().that().haveSimpleName("Dispatcher").or().haveSimpleName("CostReport")
                .should().dependOnClassesThat().haveSimpleName("Bike")
                .orShould().dependOnClassesThat().haveSimpleName("Scooter")
                .orShould().dependOnClassesThat().haveSimpleName("Van")
                .because("each vehicle should answer for itself, with no instanceof or casts")
                .check(classes);
    }

    @Test
    @DisplayName("Dispatcher and CostReport no longer switch on a type code")
    void noStringSwitches() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Vehicle.class);
        noClasses().that().haveSimpleName("Dispatcher").or().haveSimpleName("CostReport")
                .should().callMethod(String.class, "equals", Object.class)
                .orShould().callMethod(String.class, "hashCode")
                .because("a switch on a String compiles to hashCode and equals calls")
                .check(classes);
    }
}
