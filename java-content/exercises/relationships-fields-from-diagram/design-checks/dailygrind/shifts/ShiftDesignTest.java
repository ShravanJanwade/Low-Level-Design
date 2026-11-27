package dailygrind.shifts;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Constructor;
import java.lang.reflect.Executable;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ShiftDesignTest {
    @Test
    @DisplayName("Shift keeps its Manager in a private final field (association)")
    void managerIsAnAssociation() {
        Field field = fieldOfType(Shift.class, Manager.class);
        assertNotNull(field, "Give Shift a field of type Manager: the solid arrow from Shift to Manager is a field");
        int modifiers = field.getModifiers();
        assertTrue(
                Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                "Make the manager field private and final: a shift keeps the same manager all day");
    }

    @Test
    @DisplayName("Shift receives its baristas in the constructor and keeps them in a List<Barista> field (aggregation)")
    void baristasAreAnAggregation() {
        assertTrue(
                hasListFieldOf(Shift.class, Barista.class),
                "Give Shift a List<Barista> field: the hollow diamond says a shift is made up of baristas");
        boolean passedIn = Arrays.stream(Shift.class.getConstructors()).anyMatch(c -> takesListOf(c, Barista.class));
        assertTrue(
                passedIn,
                "Baristas exist before the shift does, so they arrive through the constructor as a List<Barista>");
    }

    @Test
    @DisplayName("Shift owns a List<Task> field and never accepts a Task from outside (composition)")
    void tasksAreAComposition() {
        assertTrue(
                hasListFieldOf(Shift.class, Task.class),
                "Give Shift a List<Task> field: the filled diamond says the shift owns its tasks");
        List<Executable> entryPoints = new ArrayList<>(Arrays.asList(Shift.class.getDeclaredConstructors()));
        entryPoints.addAll(Arrays.asList(Shift.class.getDeclaredMethods()));
        for (Executable entry : entryPoints) {
            for (Type parameter : entry.getGenericParameterTypes()) {
                assertFalse(
                        mentions(parameter, Task.class),
                        entry.getName() + " accepts a Task. With composition the shift creates its own tasks, in addTask");
            }
        }
    }

    @Test
    @DisplayName("Barista receives a Grinder as a method parameter and keeps no Grinder field (dependency)")
    void grinderIsADependency() {
        assertTrue(
                fieldOfType(Barista.class, Grinder.class) == null,
                "Remove the Grinder field: the dashed arrow means a barista only borrows a grinder for one call");
        boolean asParameter = Arrays.stream(Barista.class.getMethods())
                .anyMatch(m -> Arrays.asList(m.getParameterTypes()).contains(Grinder.class));
        assertTrue(asParameter, "Add grindFor(String drink, Grinder grinder): the grinder arrives as a parameter");
    }

    @Test
    @DisplayName("Barista implements StaffMember (realization)")
    void baristaRealizesStaffMember() {
        assertTrue(
                StaffMember.class.isAssignableFrom(Barista.class),
                "Declare Barista implements StaffMember: the dashed line with a hollow triangle is a realization");
    }

    @Test
    @DisplayName("Grinder extends Equipment (inheritance)")
    void grinderExtendsEquipment() {
        assertTrue(Equipment.class.isAssignableFrom(Grinder.class), "Keep Grinder extends Equipment");
    }

    private static Field fieldOfType(Class<?> owner, Class<?> type) {
        for (Field field : owner.getDeclaredFields()) {
            if (field.getType() == type) {
                return field;
            }
        }
        return null;
    }

    private static boolean hasListFieldOf(Class<?> owner, Class<?> element) {
        for (Field field : owner.getDeclaredFields()) {
            if (isListOf(field.getGenericType(), element)) {
                return true;
            }
        }
        return false;
    }

    private static boolean takesListOf(Constructor<?> constructor, Class<?> element) {
        for (Type parameter : constructor.getGenericParameterTypes()) {
            if (isListOf(parameter, element)) {
                return true;
            }
        }
        return false;
    }

    private static boolean isListOf(Type type, Class<?> element) {
        if (!(type instanceof ParameterizedType parameterized)) {
            return false;
        }
        Type[] arguments = parameterized.getActualTypeArguments();
        return parameterized.getRawType() == List.class && arguments.length == 1 && arguments[0] == element;
    }

    private static boolean mentions(Type type, Class<?> target) {
        if (type == target) {
            return true;
        }
        if (type instanceof ParameterizedType parameterized) {
            return Arrays.stream(parameterized.getActualTypeArguments()).anyMatch(t -> mentions(t, target));
        }
        return false;
    }
}
