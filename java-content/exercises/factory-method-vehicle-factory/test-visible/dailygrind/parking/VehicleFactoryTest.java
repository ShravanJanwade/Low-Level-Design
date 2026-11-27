package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("VehicleFactory")
class VehicleFactoryTest {
    @Test
    @DisplayName("makes a Car, which needs a medium spot, from the type CAR")
    void makesCar() {
        Vehicle vehicle = create("CAR", "DG-101");
        assertInstanceOf(Car.class, vehicle);
        assertEquals(SpotSize.MEDIUM, vehicle.spotSize());
    }

    @Test
    @DisplayName("makes a Motorcycle from the type MOTORCYCLE")
    void makesMotorcycle() {
        assertInstanceOf(Motorcycle.class, create("MOTORCYCLE", "DG-303"));
    }

    @Test
    @DisplayName("accepts a type written in lower case")
    void acceptsLowerCase() {
        assertInstanceOf(Car.class, create("car", "DG-104"));
    }

    @Test
    @DisplayName("rejects a vehicle type it does not know")
    void rejectsUnknownType() {
        assertThrows(IllegalArgumentException.class, () -> create("BUS", "DG-999"));
    }

    @Test
    @DisplayName("lets the entry gate park a van in a large spot")
    void gateParksVan() {
        EntryGate gate = new EntryGate(new ParkingLot(1, 1, 1));
        assertEquals("DG-202 parked in a LARGE spot", gate.admit("VAN", "DG-202"));
    }

    /** Calls your VehicleFactory.create by name, so these tests compile before the class exists. */
    private static Vehicle create(String type, String plate) {
        Method create = createMethod();
        try {
            Object vehicle = create.invoke(null, type, plate);
            if (vehicle instanceof Vehicle made) {
                return made;
            }
            return fail("VehicleFactory.create must return a Vehicle");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException problem) {
                throw problem;
            }
            throw new AssertionError(e.getCause());
        } catch (IllegalAccessException e) {
            return fail("Make VehicleFactory.create public");
        }
    }

    private static Method createMethod() {
        try {
            Method create = Class.forName("dailygrind.parking.VehicleFactory").getMethod("create", String.class, String.class);
            if (!Modifier.isStatic(create.getModifiers())) {
                return fail("Make VehicleFactory.create static, so callers need no factory object");
            }
            return create;
        } catch (ClassNotFoundException e) {
            return fail("Create a class named VehicleFactory in the dailygrind.parking package");
        } catch (NoSuchMethodException e) {
            return fail("Give VehicleFactory a public static method create(String type, String plate)");
        }
    }
}
