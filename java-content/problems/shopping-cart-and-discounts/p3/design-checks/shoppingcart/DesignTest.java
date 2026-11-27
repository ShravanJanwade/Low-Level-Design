package shoppingcart;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.checkout.Checkout;
import shoppingcart.checkout.Receipt;
import shoppingcart.discount.AllOf;
import shoppingcart.discount.BestOf;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

@DisplayName("Design checks")
class DesignTest {
    private static final Set<Class<?>> FLOATING = Set.of(double.class, float.class, Double.class, Float.class);

    @Test
    @DisplayName("money is whole cents everywhere: no field or method uses float or double")
    void noFloatingPointMoney() {
        for (Class<?> type : List.of(Product.class, LineItem.class, Cart.class, Receipt.class, Checkout.class,
                PercentOff.class, BuyOneGetOne.class, AllOf.class, BestOf.class)) {
            for (Field field : type.getDeclaredFields()) {
                assertFalse(FLOATING.contains(field.getType()),
                        type.getSimpleName() + "." + field.getName() + " is floating point: keep money in long cents");
            }
            for (Method method : type.getDeclaredMethods()) {
                assertFalse(FLOATING.contains(method.getReturnType()),
                        type.getSimpleName() + "." + method.getName() + " returns floating point: keep money in long cents");
            }
        }
    }

    @Test
    @DisplayName("Cart keeps every field private")
    void cartFieldsArePrivate() {
        for (Field field : Cart.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the cart may change its lines");
        }
    }

    @Test
    @DisplayName("Checkout names only the Discount interface, never a concrete discount")
    void checkoutKnowsOnlyDiscount() {
        JavaClasses classes = new ClassFileImporter().importPackages("shoppingcart");
        noClasses()
                .that().haveSimpleName("Checkout")
                .should().dependOnClassesThat().implement(Discount.class)
                .because("the shop picks today's offer when it builds the checkout, so a new offer never edits it")
                .check(classes);
    }

    @Test
    @DisplayName("AllOf and BestOf are Discounts that hold their parts as Discounts, so they nest")
    void compositesHoldDiscounts() {
        for (Class<?> composite : List.of(AllOf.class, BestOf.class)) {
            assertTrue(Discount.class.isAssignableFrom(composite), composite.getSimpleName() + " should implement Discount");
            boolean holdsDiscounts = Arrays.stream(composite.getDeclaredFields())
                    .anyMatch(field -> field.getGenericType().getTypeName().contains("shoppingcart.discount.Discount"));
            assertTrue(holdsDiscounts, composite.getSimpleName() + " should keep its parts as Discounts, so a part can be a composite too");
        }
    }
}
