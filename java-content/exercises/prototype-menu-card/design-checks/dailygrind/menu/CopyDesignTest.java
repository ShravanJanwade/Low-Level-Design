package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CopyDesignTest {
    private static final List<Class<?>> MENU_CLASSES =
            List.of(MenuCard.class, MenuSection.class, MenuItem.class);

    @Test
    @DisplayName("no menu class implements Cloneable; copies go through copy constructors")
    void noCloneable() {
        for (Class<?> type : MENU_CLASSES) {
            assertFalse(
                    Cloneable.class.isAssignableFrom(type),
                    type.getSimpleName() + " should copy with a copy constructor, not clone()");
        }
    }

    @Test
    @DisplayName("MenuCard, MenuSection and MenuItem each have a copy constructor")
    void copyConstructors() {
        for (Class<?> type : MENU_CLASSES) {
            try {
                type.getConstructor(type);
            } catch (NoSuchMethodException e) {
                String name = type.getSimpleName();
                fail(name + " needs a public copy constructor that takes a " + name);
            }
        }
    }
}
