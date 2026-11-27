package dailygrind.fleet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cars, more cases")
class CarHiddenTest {
    @Test
    @DisplayName("a standard petrol car goes 700 km")
    void standardPetrolCar() {
        assertEquals(700, car(engine("PetrolEngine"), "STANDARD").rangeKm());
    }

    @Test
    @DisplayName("a standard hybrid car goes 900 km at up to 180 km/h")
    void standardHybridCar() {
        Car car = car(engine("HybridEngine"), "STANDARD");
        assertEquals(900, car.rangeKm());
        assertEquals(180, car.topSpeedKmh());
    }

    @Test
    @DisplayName("describe names a standard electric car correctly")
    void describesAStandardCar() {
        assertEquals("standard electric car", car(engine("ElectricEngine"), "STANDARD").describe());
    }

    @Test
    @DisplayName("Car works with an engine written later, without any change")
    void worksWithANewEngine() {
        Class<?> engineType = type("Engine");
        Object hydrogen = Proxy.newProxyInstance(
                engineType.getClassLoader(),
                new Class<?>[] {engineType},
                (proxy, method, args) -> switch (method.getName()) {
                    case "rangeKm" -> 1000;
                    case "label" -> "hydrogen";
                    case "hashCode" -> 0;
                    case "equals" -> proxy == args[0];
                    default -> "hydrogen engine";
                });
        Car car = car(hydrogen, "SPORTS");
        assertEquals(800, car.rangeKm());
        assertEquals("sports hydrogen car", car.describe());
    }

    @Test
    @DisplayName("refuses to build a car without an engine")
    void refusesAMissingEngine() {
        assertThrows(NullPointerException.class, () -> car(null, "STANDARD"));
    }

    private static Car car(Object engine, String tuningConstant) {
        Class<?> engineType = type("Engine");
        Class<?> tuningType = type("Tuning");
        Object tuning = null;
        for (Object value : tuningType.getEnumConstants() == null ? new Object[0] : tuningType.getEnumConstants()) {
            if (((Enum<?>) value).name().equals(tuningConstant)) {
                tuning = value;
            }
        }
        if (tuning == null) {
            return fail("Make Tuning an enum with a constant named " + tuningConstant);
        }
        try {
            return Car.class.getConstructor(engineType, tuningType).newInstance(engine, tuning);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtime) {
                throw runtime;
            }
            return fail("Car's constructor threw " + e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("Give Car a public constructor that takes an Engine and a Tuning");
        }
    }

    private static Object engine(String className) {
        try {
            return Class.forName("dailygrind.fleet." + className).getDeclaredConstructor().newInstance();
        } catch (ReflectiveOperationException e) {
            return fail("Create a class named " + className + " with a public no-argument constructor");
        }
    }

    private static Class<?> type(String name) {
        try {
            return Class.forName("dailygrind.fleet." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a type named " + name + " in package dailygrind.fleet");
        }
    }
}
