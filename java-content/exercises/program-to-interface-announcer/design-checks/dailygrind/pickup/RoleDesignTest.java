package dailygrind.pickup;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RoleDesignTest {
    @Test
    @DisplayName("PickupCounter does not depend on Loudspeaker or DisplayBoard")
    void counterKnowsOnlyTheRole() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(PickupCounter.class);
        noClasses().that().haveSimpleName("PickupCounter")
                .should().dependOnClassesThat().haveSimpleName("Loudspeaker")
                .orShould().dependOnClassesThat().haveSimpleName("DisplayBoard")
                .because("the counter should name the Announcer role, not the classes that fill it")
                .check(classes);
    }

    @Test
    @DisplayName("Loudspeaker and DisplayBoard both implement Announcer")
    void bothAnnouncersImplementTheRole() {
        Class<?> role = type("Announcer");
        assertTrue(role.isInterface(), "Announcer should be an interface");
        assertTrue(role.isAssignableFrom(Loudspeaker.class), "Make Loudspeaker implement Announcer");
        assertTrue(role.isAssignableFrom(type("DisplayBoard")), "Make DisplayBoard implement Announcer");
    }

    @Test
    @DisplayName("history() is declared to return List, not ArrayList")
    void historyReturnsTheListRole() throws NoSuchMethodException {
        assertEquals(List.class, PickupCounter.class.getMethod("history").getReturnType(),
                "Declare history() as returning List<String>");
    }

    @Test
    @DisplayName("PickupCounter declares its fields by role")
    void fieldsAreDeclaredByRole() {
        boolean holdsAnnouncer = false;
        for (Field field : PickupCounter.class.getDeclaredFields()) {
            assertFalse(field.getType() == ArrayList.class, "Declare " + field.getName() + " as a List, not an ArrayList");
            int modifiers = field.getModifiers();
            holdsAnnouncer |= field.getType().getSimpleName().equals("Announcer")
                    && Modifier.isPrivate(modifiers)
                    && Modifier.isFinal(modifiers);
        }
        assertTrue(holdsAnnouncer, "Keep the announcer in a private final field declared as Announcer");
    }

    private static Class<?> type(String name) {
        try {
            return Class.forName("dailygrind.pickup." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create " + name + " in package dailygrind.pickup");
        }
    }
}
