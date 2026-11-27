package coffeemachine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.ExtraShot;
import coffeemachine.addon.OatMilk;
import coffeemachine.alert.StockListener;
import coffeemachine.model.Drink;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("a Recipe cannot change once it is built: every field is private and final")
    void recipeIsImmutable() {
        for (Field field : Recipe.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            assertTrue(Modifier.isPrivate(field.getModifiers()) && Modifier.isFinal(field.getModifiers()),
                    field.getName() + " should be private and final: a recipe is shared by every drink made from it");
        }
    }

    @Test
    @DisplayName("CoffeeMachine keeps every field private")
    void machineFieldsArePrivate() {
        for (Field field : CoffeeMachine.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the machine may change its recipes and stock");
        }
    }

    @Test
    @DisplayName("every add-on is a Drink that wraps another Drink")
    void addOnsWrapDrinks() {
        for (Class<?> addOn : List.of(ExtraShot.class, CaramelSyrup.class, OatMilk.class)) {
            assertTrue(Drink.class.isAssignableFrom(addOn), addOn.getSimpleName() + " should implement Drink");
            boolean wraps = Arrays.stream(addOn.getConstructors())
                    .map(Constructor::getParameterTypes)
                    .anyMatch(types -> types.length == 1 && types[0] == Drink.class);
            assertTrue(wraps, addOn.getSimpleName() + " should have a public constructor that takes the Drink it wraps");
        }
    }

    @Test
    @DisplayName("CoffeeMachine never names an add-on class")
    void machineBrewsAnyDrink() {
        JavaClasses classes = new ClassFileImporter().importPackages("coffeemachine");
        noClasses()
                .that().haveSimpleName("CoffeeMachine")
                .should().dependOnClassesThat().resideInAPackage("coffeemachine.addon..")
                .because("the machine brews any Drink, so a new add-on is a new class and never an edit to the machine")
                .check(classes);
    }

    @Test
    @DisplayName("CoffeeMachine never names a concrete listener: it tells every StockListener")
    void machineNamesOnlyTheListenerInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("coffeemachine");
        noClasses()
                .that().haveSimpleName("CoffeeMachine")
                .should().dependOnClassesThat().implement(StockListener.class)
                .because("a new screen, log or reorder service subscribes itself, so the machine never changes to add one")
                .check(classes);
    }
}
