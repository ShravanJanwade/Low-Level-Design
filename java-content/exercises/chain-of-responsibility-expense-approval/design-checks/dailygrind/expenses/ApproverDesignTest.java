package dailygrind.expenses;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ApproverDesignTest {
    private static final List<String> APPROVERS = List.of("ShiftLead", "StoreManager", "RegionalManager");

    @Test
    @DisplayName("ShiftLead, StoreManager and RegionalManager each extend Approver")
    void approversExtendTheBase() {
        for (String name : APPROVERS) {
            assertEquals(Approver.class, approver(name).getSuperclass(), name + " must extend Approver");
        }
    }

    @Test
    @DisplayName("the chain starts with the shift lead")
    void chainStartsWithTheShiftLead() {
        assertEquals(approver("ShiftLead"), ApprovalChain.standard().getClass(), "ApprovalChain.standard() must return the ShiftLead at the head");
    }

    @Test
    @DisplayName("no approver names another approver: the links live in ApprovalChain")
    void approversDoNotKnowEachOther() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Approver.class);
        for (String name : APPROVERS) {
            String others = String.join("|", APPROVERS.stream().filter(other -> !other.equals(name)).toList());
            noClasses()
                    .that().haveSimpleName(name)
                    .should().dependOnClassesThat().haveNameMatching("dailygrind\\.expenses\\.(" + others + ")")
                    .because("each approver only passes the expense on; ApprovalChain decides who comes next")
                    .check(classes);
        }
    }

    @Test
    @DisplayName("the approvers keep no mutable fields")
    void approversKeepNoMutableFields() {
        for (String name : APPROVERS) {
            for (Field field : approver(name).getDeclaredFields()) {
                assertTrue(Modifier.isFinal(field.getModifiers()), "Make " + name + "." + field.getName() + " final: one chain serves every expense");
            }
        }
    }

    private static Class<?> approver(String name) {
        try {
            return Class.forName("dailygrind.expenses." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + name + " in the dailygrind.expenses package");
        }
    }
}
