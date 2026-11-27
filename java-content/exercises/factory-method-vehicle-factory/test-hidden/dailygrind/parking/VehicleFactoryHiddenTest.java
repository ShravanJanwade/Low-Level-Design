package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("VehicleFactory, more cases")
class VehicleFactoryHiddenTest {
    @Test
    @DisplayName("makes a Van, which needs a large spot, from the type VAN")
    void makesVan() {
        Vehicle vehicle = create("VAN", "DG-202");
        assertInstanceOf(Van.class, vehicle);
        assertEquals(SpotSize.LARGE, vehicle.spotSize());
    }

    @Test
    @DisplayName("keeps the plate it was given")
    void keepsPlate() {
        assertEquals("DG-555", create("Motorcycle", "DG-555").plate());
    }

    @Test
    @DisplayName("rejects a blank plate")
    void rejectsBlankPlate() {
        assertThrows(IllegalArgumentException.class, () -> create("CAR", "  "));
    }

    @Test
    @DisplayName("names the unknown type in its error message")
    void namesUnknownType() {
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () -> create("BUS", "DG-999"));
        assertTrue(error.getMessage().contains("BUS"), "Say which type was unknown, for example: Unknown vehicle type: BUS");
    }

    @Test
    @DisplayName("lets the reservation desk take a type in lower case too")
    void deskAcceptsLowerCase() {
        assertEquals("Reserved a LARGE spot for DG-202", new ReservationDesk().reserve("van", "DG-202"));
    }

    @Test
    @DisplayName("stops a blank plate at the entry gate without using up a spot")
    void gateRejectsBlankPlate() {
        ParkingLot lot = new ParkingLot(1, 1, 1);
        EntryGate gate = new EntryGate(lot);
        assertThrows(IllegalArgumentException.class, () -> gate.admit("CAR", " "));
        assertEquals(1, lot.freeSpots(SpotSize.MEDIUM));
    }

    /** Calls your VehicleFactory.create by name, so these tests compile before the class exists. */
    private static Vehicle create(String type, String plate) {
        try {
            Method create = Class.forName("dailygrind.parking.VehicleFactory").getMethod("create", String.class, String.class);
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
        } catch (ClassNotFoundException e) {
            return fail("Create a class named VehicleFactory in the dailygrind.parking package");
        } catch (ReflectiveOperationException | NullPointerException e) {
            return fail("Give VehicleFactory a public static method create(String type, String plate)");
        }
    }
}
