package dailygrind.reports;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderReportsDesignTest {
    @Test
    @DisplayName("OrderReports has no anonymous classes left")
    void noAnonymousClasses() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(OrderReports.class);
        noClasses()
                .that().haveNameMatching("dailygrind\\.reports\\.OrderReports\\$.*")
                .should().beAnonymousClasses()
                .because("a lambda or a method reference says the same thing in one line")
                .allowEmptyShould(true)
                .check(classes);
    }

    @Test
    @DisplayName("customersToChase filters with a stream, not a hand-written loop")
    void customersToChaseUsesAStream() {
        JavaClass reports = new ClassFileImporter().importClasses(OrderReports.class).get(OrderReports.class);
        boolean filtersAStream = reports.getMethod("customersToChase", long.class).getMethodCallsFromSelf().stream()
                .anyMatch(call -> call.getTarget().getOwner().isEquivalentTo(Stream.class)
                        && call.getTarget().getName().equals("filter"));
        assertTrue(filtersAStream, "Build customersToChase as one pipeline: orders.stream().filter(...)...");
    }
}
