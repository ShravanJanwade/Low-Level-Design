package dailygrind.fleet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cars built from an engine and a tuning")
class CarTest {
    @Test
    @DisplayName("a standard electric car goes 400 km at up to 180 km/h")
    void standardElectricCar() {
        Car car = car("ElectricEngine", "STANDARD");
        assertEquals(400, car.rangeKm());
        assertEquals(180, car.topSpeedKmh());
    }

    @Test
    @DisplayName("sports tuning gives 250 km/h and keeps 80% of the range")
    void sportsElectricCar() {
        Car car = car("ElectricEngine", "SPORTS");
        assertEquals(320, car.rangeKm());
        assertEquals(250, car.topSpeedKmh());
    }

    @Test
    @DisplayName("a sports petrol car goes 560 km")
    void sportsPetrolCar() {
        assertEquals(560, car("PetrolEngine", "SPORTS").rangeKm());
    }

    @Test
    @DisplayName("a hybrid sports car needs no new Car class: 720 km at up to 250 km/h")
    void sportsHybridCar() {
        Car car = car("HybridEngine", "SPORTS");
        assertEquals(720, car.rangeKm());
        assertEquals(250, car.topSpeedKmh());
    }

    @Test
    @DisplayName("describe names the tuning, then the engine")
    void describeNamesTheParts() {
        assertEquals("sports hybrid car", car("HybridEngine", "SPORTS").describe());
    }

    /** Builds a car from parts found by name, so these tests compile before the parts exist. */
    private static Car car(String engineClass, String tuningConstant) {
        Class<?> engineType = type("Engine", "interface");
        Class<?> tuningType = type("Tuning", "enum");
        Object engine = engine(engineClass, engineType);
        Object tuning = constant(tuningType, tuningConstant);
        try {
            return Car.class.getConstructor(engineType, tuningType).newInstance(engine, tuning);
        } catch (NoSuchMethodException e) {
            return fail("Give Car a public constructor that takes an Engine and a Tuning");
        } catch (ReflectiveOperationException e) {
            return fail("Could not create a Car: make it a concrete final class (" + e + ")");
        }
    }

    private static Class<?> type(String name, String kind) {
        try {
            return Class.forName("dailygrind.fleet." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create an " + kind + " named " + name + " in package dailygrind.fleet");
        }
    }

    private static Object engine(String className, Class<?> engineType) {
        try {
            Class<?> type = Class.forName("dailygrind.fleet." + className);
            if (!engineType.isAssignableFrom(type)) {
                return fail(className + " must implement Engine");
            }
            return type.getDeclaredConstructor().newInstance();
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + className + " in package dailygrind.fleet");
        } catch (ReflectiveOperationException e) {
            return fail(className + " needs a public constructor that takes no arguments");
        }
    }

    private static Object constant(Class<?> tuningType, String name) {
        for (Object value : tuningType.getEnumConstants() == null ? new Object[0] : tuningType.getEnumConstants()) {
            if (((Enum<?>) value).name().equals(name)) {
                return value;
            }
        }
        return fail("Make Tuning an enum with a constant named " + name);
    }
}
