package dailygrind.office;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OfficeDesignTest {
    private static final Map<String, String> ROLE_METHODS = Map.of("Printer", "print", "Scanner", "scan", "Fax", "fax");
    private static final List<String> OFFICE_TYPES =
            List.of("Machine", "OfficeMachine", "BasicPrinter", "Printer", "Scanner", "Fax");

    private static JavaClasses office() {
        return new ClassFileImporter().importPackagesOf(OfficeMachine.class);
    }

    @Test
    @DisplayName("Printer, Scanner and Fax are interfaces with one method each")
    void smallRoleInterfaces() {
        for (Map.Entry<String, String> role : ROLE_METHODS.entrySet()) {
            Class<?> type = role(role.getKey());
            assertTrue(type.isInterface(), "Make " + role.getKey() + " an interface");
            List<String> methods = Arrays.stream(type.getDeclaredMethods())
                    .filter(m -> Modifier.isAbstract(m.getModifiers()))
                    .map(Method::getName)
                    .toList();
            assertEquals(List.of(role.getValue()), methods, role.getKey() + " should declare just " + role.getValue());
        }
    }

    @Test
    @DisplayName("OfficeMachine plays all three roles")
    void officeMachinePlaysEveryRole() {
        for (String role : ROLE_METHODS.keySet()) {
            assertTrue(role(role).isAssignableFrom(OfficeMachine.class), "OfficeMachine should implement " + role);
        }
    }

    @Test
    @DisplayName("BasicPrinter is a Printer and nothing else, so it has no scan or fax to fake")
    void basicPrinterOnlyPrints() {
        assertTrue(role("Printer").isAssignableFrom(BasicPrinter.class), "BasicPrinter should implement Printer");
        assertFalse(role("Scanner").isAssignableFrom(BasicPrinter.class), "BasicPrinter cannot scan, so it must not be a Scanner");
        assertFalse(role("Fax").isAssignableFrom(BasicPrinter.class), "BasicPrinter cannot fax, so it must not be a Fax");
        for (Method method : BasicPrinter.class.getDeclaredMethods()) {
            assertFalse(
                    method.getName().equals("scan") || method.getName().equals("fax"),
                    "Delete BasicPrinter." + method.getName() + "(): nothing should force it to pretend");
        }
    }

    @Test
    @DisplayName("Each desk depends only on the role it uses")
    void desksKnowOneRole() {
        JavaClasses classes = office();
        Map<String, String> roleOf = Map.of("ReceiptDesk", "Printer", "InvoiceArchive", "Scanner", "SupplierDesk", "Fax");
        for (Map.Entry<String, String> desk : roleOf.entrySet()) {
            classes().that().haveSimpleName(desk.getKey())
                    .should().dependOnClassesThat().haveSimpleName(desk.getValue())
                    .because(desk.getKey() + " should take a " + desk.getValue())
                    .check(classes);
            for (String other : OFFICE_TYPES) {
                if (!other.equals(desk.getValue())) {
                    noClasses().that().haveSimpleName(desk.getKey())
                            .should().dependOnClassesThat().haveSimpleName(other)
                            .because(desk.getKey() + " uses only the " + desk.getValue() + " role")
                            .check(classes);
                }
            }
        }
    }

    @Test
    @DisplayName("The fat Machine interface is gone")
    void machineIsGone() {
        assertThrows(
                ClassNotFoundException.class,
                () -> Class.forName("dailygrind.office.Machine"),
                "Delete Machine once nothing depends on it");
    }

    @Test
    @DisplayName("No machine throws UnsupportedOperationException")
    void noRefusedMethods() {
        noClasses()
                .should().callConstructor(UnsupportedOperationException.class)
                .orShould().callConstructor(UnsupportedOperationException.class, String.class)
                .because("a class that only implements the roles it can play never has to refuse a call")
                .check(office());
    }

    private static Class<?> role(String name) {
        try {
            return Class.forName("dailygrind.office." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named " + name + " in the dailygrind.office package");
        }
    }
}
