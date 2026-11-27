package dailygrind.aviary;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.lang.reflect.WildcardType;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class AviaryDesignTest {
    private static JavaClasses aviary() {
        return new ClassFileImporter().importPackagesOf(Bird.class);
    }

    @Test
    @DisplayName("Bird no longer promises that every bird can fly")
    void birdDoesNotPromiseFlight() {
        boolean promisesFlight = Arrays.stream(Bird.class.getMethods()).anyMatch(m -> m.getName().equals("fly"));
        assertFalse(promisesFlight, "Remove fly() from Bird: a penguin is a bird, and it cannot keep that promise");
    }

    @Test
    @DisplayName("Sparrow and Parrot are Flyers, and Penguin is not")
    void onlyFlyersFly() {
        Class<?> flyer = flyerType();
        assertTrue(flyer.isInterface(), "Make Flyer an interface");
        assertTrue(flyer.isAssignableFrom(Sparrow.class), "Sparrow should implement Flyer");
        assertTrue(flyer.isAssignableFrom(Parrot.class), "Parrot should implement Flyer");
        assertFalse(flyer.isAssignableFrom(Penguin.class), "Penguin must not implement Flyer: it cannot fly");
    }

    @Test
    @DisplayName("AirShow.perform takes Flyers, so the compiler keeps penguins out")
    void airShowTakesFlyers() throws NoSuchMethodException {
        Method perform = AirShow.class.getMethod("perform", List.class);
        Type parameter = perform.getGenericParameterTypes()[0];
        assertTrue(parameter instanceof ParameterizedType, "Declare perform(List<Flyer> flyers)");
        Type element = ((ParameterizedType) parameter).getActualTypeArguments()[0];
        if (element instanceof WildcardType wildcard) {
            element = wildcard.getUpperBounds()[0];
        }
        assertTrue(element.equals(flyerType()), "Declare perform(List<Flyer> flyers), so only flyers can be entered");
    }

    @Test
    @DisplayName("Keeper and AirShow never check a bird's class with instanceof")
    void noTypeChecks() {
        JavaClasses classes = aviary();
        for (Class<?> caller : List.of(Keeper.class, AirShow.class)) {
            assertTrue(
                    classes.get(caller).getInstanceofChecks().isEmpty(),
                    caller.getSimpleName() + " uses instanceof: let each bird answer for itself instead");
        }
    }

    @Test
    @DisplayName("No bird refuses a method by throwing UnsupportedOperationException")
    void noRefusedMethods() {
        noClasses()
                .should().callConstructor(UnsupportedOperationException.class)
                .orShould().callConstructor(UnsupportedOperationException.class, String.class)
                .because("a subtype that refuses an inherited method breaks the parent's promise")
                .check(aviary());
    }

    private static Class<?> flyerType() {
        try {
            return Class.forName("dailygrind.aviary.Flyer");
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named Flyer in the dailygrind.aviary package");
        }
    }
}
