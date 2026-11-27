package shoppingcart;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

@DisplayName("Design checks")
class DesignTest {
    private static final Set<Class<?>> FLOATING = Set.of(double.class, float.class, Double.class, Float.class);

    @Test
    @DisplayName("money is whole cents everywhere: no field or method uses float or double")
    void noFloatingPointMoney() {
        for (Class<?> type : List.of(Product.class, LineItem.class, Cart.class)) {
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
}
