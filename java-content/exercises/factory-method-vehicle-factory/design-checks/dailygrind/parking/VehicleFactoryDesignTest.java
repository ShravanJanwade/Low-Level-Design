package dailygrind.parking;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class VehicleFactoryDesignTest {
    @Test
    @DisplayName("VehicleFactory.create is public and static, and returns a Vehicle")
    void createIsAStaticFactoryMethod() {
        try {
            Method create = factoryClass().getMethod("create", String.class, String.class);
            assertTrue(Modifier.isStatic(create.getModifiers()), "Make create static, so callers need no factory object");
            assertEquals(Vehicle.class, create.getReturnType(), "Return the Vehicle interface, so callers never see the concrete class");
        } catch (NoSuchMethodException e) {
            fail("Give VehicleFactory a public static method create(String type, String plate)");
        }
    }

    @Test
    @DisplayName("VehicleFactory cannot be instantiated: every constructor is private")
    void cannotBeInstantiated() {
        for (Constructor<?> constructor : factoryClass().getDeclaredConstructors()) {
            assertTrue(
                    Modifier.isPrivate(constructor.getModifiers()),
                    "Add private VehicleFactory() {}: nobody needs a VehicleFactory object, only its static method");
        }
    }

    @Test
    @DisplayName("EntryGate and ReservationDesk depend on Vehicle, not on Motorcycle, Car or Van")
    void clientsDependOnTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(EntryGate.class);
        noClasses()
                .that().haveSimpleName("EntryGate")
                .or().haveSimpleName("ReservationDesk")
                .should().dependOnClassesThat().implement(Vehicle.class)
                .because("only VehicleFactory should know which class each vehicle type becomes")
                .check(classes);
    }

    private static Class<?> factoryClass() {
        try {
            return Class.forName("dailygrind.parking.VehicleFactory");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named VehicleFactory in the dailygrind.parking package");
        }
    }
}
