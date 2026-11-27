package dailygrind.rewards;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.base.DescribedPredicate;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaMethodCall;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ResponsibilityDesignTest {
    @Test
    @DisplayName("StampCard decides whether a free drink is due")
    void cardOwnsTheFreeDrinkRule() {
        assertTrue(
                declares("freeDrinkDue"),
                "Add public boolean freeDrinkDue() to StampCard: the card holds the stamps, so it is the information expert");
    }

    @Test
    @DisplayName("StampCard adds its own stamps and redeems its own free drink")
    void cardChangesItsOwnStamps() {
        assertTrue(declares("addStamps", int.class), "Add public void addStamps(int drinks) to StampCard");
        assertTrue(declares("redeemFreeDrink"), "Add public void redeemFreeDrink() to StampCard, and let it refuse when too few stamps");
    }

    @Test
    @DisplayName("StampCard counts down to the next free drink itself")
    void cardCountsDown() {
        assertTrue(declares("stampsUntilFreeDrink"), "Add public int stampsUntilFreeDrink() to StampCard");
    }

    @Test
    @DisplayName("StampCard has no setter for its stamps")
    void noSetter() {
        boolean hasSetter = Arrays.stream(StampCard.class.getDeclaredMethods())
                .anyMatch(method -> method.getName().startsWith("set"));
        assertFalse(hasSetter, "Remove setStamps: with a public setter, any class can break the card's rules");
    }

    @Test
    @DisplayName("RewardsDesk calls no getters or setters on StampCard")
    void deskTellsInsteadOfAsking() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(RewardsDesk.class);
        DescribedPredicate<JavaMethodCall> getterOrSetter = DescribedPredicate.describe(
                "a getter or setter on StampCard",
                call -> call.getTarget().getOwner().getSimpleName().equals("StampCard")
                        && call.getTarget().getName().matches("(get|set)[A-Z].*"));
        noClasses()
                .that().haveSimpleName("RewardsDesk")
                .should().callMethodWhere(getterOrSetter)
                .because("the desk should tell the card what to do, not read its stamps and do the math itself")
                .check(classes);
    }

    private static boolean declares(String name, Class<?>... parameterTypes) {
        for (Method method : StampCard.class.getDeclaredMethods()) {
            if (method.getName().equals(name)
                    && Modifier.isPublic(method.getModifiers())
                    && Arrays.equals(method.getParameterTypes(), parameterTypes)) {
                return true;
            }
        }
        return false;
    }
}
