package dailygrind.menu;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MenuDesignTest {
    @Test
    @DisplayName("MenuItem and MenuCategory both implement MenuEntry")
    void bothAreMenuEntries() {
        for (String name : List.of("MenuItem", "MenuCategory")) {
            assertTrue(
                    MenuEntry.class.isAssignableFrom(entryClass(name)),
                    name + " must implement MenuEntry, so a category can hold either one");
        }
    }

    @Test
    @DisplayName("MenuCategory keeps a List<MenuEntry>, so a category can hold categories")
    void categoryHoldsEntries() {
        boolean holdsEntries = false;
        for (Field field : entryClass("MenuCategory").getDeclaredFields()) {
            Type type = field.getGenericType();
            if (type instanceof ParameterizedType list
                    && list.getRawType() == List.class
                    && list.getActualTypeArguments()[0] == MenuEntry.class) {
                holdsEntries = true;
            }
        }
        assertTrue(holdsEntries, "Give MenuCategory a field of type List<MenuEntry>, not List<MenuItem>");
    }

    @Test
    @DisplayName("MenuCategory never checks whether an entry is a MenuItem")
    void categoryAsksEveryEntryTheSameWay() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(MenuEntry.class);
        noClasses()
                .that().haveSimpleName("MenuCategory")
                .should().dependOnClassesThat().haveSimpleName("MenuItem")
                .because("a category should ask every entry the same question and let it answer")
                .check(classes);
    }

    private static Class<?> entryClass(String name) {
        try {
            return Class.forName("dailygrind.menu." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + name + " in the dailygrind.menu package");
        }
    }
}
