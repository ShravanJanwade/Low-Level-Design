package dailygrind.shop;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SpecificationDesignTest {
    private static final List<Class<?>> RULES = List.of(PriceBelow.class, BrandIs.class);

    @Test
    @DisplayName("PriceBelow and BrandIs are Specifications of Product")
    void rulesAreSpecifications() {
        for (Class<?> rule : RULES) {
            assertTrue(
                    Specification.class.isAssignableFrom(rule),
                    rule.getSimpleName() + " must implement Specification<Product>, so it can be combined and parsed");
        }
    }

    @Test
    @DisplayName("and, or and not are default methods, so every rule can be combined")
    void combinatorsLiveInTheInterface() throws NoSuchMethodException {
        assertTrue(Specification.class.getMethod("and", Specification.class).isDefault(), "Keep and() a default method");
        assertTrue(Specification.class.getMethod("or", Specification.class).isDefault(), "Keep or() a default method");
        assertTrue(Specification.class.getMethod("not").isDefault(), "Keep not() a default method");
    }

    @Test
    @DisplayName("the rules keep no mutable state")
    void rulesAreImmutable() {
        for (Class<?> rule : RULES) {
            for (Field field : rule.getDeclaredFields()) {
                assertTrue(
                        Modifier.isFinal(field.getModifiers()),
                        "Make " + rule.getSimpleName() + "." + field.getName() + " final: a rule must give the same answer every time");
            }
        }
    }
}
