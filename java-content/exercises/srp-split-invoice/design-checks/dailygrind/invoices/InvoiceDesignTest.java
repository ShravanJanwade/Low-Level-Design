package dailygrind.invoices;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class InvoiceDesignTest {
    private static final Set<String> DATA_METHODS =
            Set.of("number", "customer", "lines", "equals", "hashCode", "toString");

    private static JavaClasses invoicePackage() {
        return new ClassFileImporter().importPackagesOf(Invoice.class);
    }

    @Test
    @DisplayName("Invoice only holds its data: no pricing, formatting or saving methods")
    void invoiceOnlyHoldsData() {
        for (Method method : Invoice.class.getDeclaredMethods()) {
            if (Modifier.isPublic(method.getModifiers()) && !method.isSynthetic()) {
                assertTrue(
                        DATA_METHODS.contains(method.getName()),
                        "Move " + method.getName() + "() out of Invoice: it changes for a different reason than the invoice's data");
            }
        }
    }

    @Test
    @DisplayName("InvoiceCalculator knows nothing about formatting or storage")
    void calculatorStaysFocused() {
        noClasses().that().haveSimpleName("InvoiceCalculator")
                .should().dependOnClassesThat().haveSimpleName("InvoiceFormatter")
                .orShould().dependOnClassesThat().haveSimpleName("InvoiceRepository")
                .because("pricing rules should not change when the layout or the storage does")
                .check(invoicePackage());
    }

    @Test
    @DisplayName("InvoiceRepository stores invoices without pricing or formatting them")
    void repositoryStaysFocused() {
        noClasses().that().haveSimpleName("InvoiceRepository")
                .should().dependOnClassesThat().haveSimpleName("InvoiceCalculator")
                .orShould().dependOnClassesThat().haveSimpleName("InvoiceFormatter")
                .because("storage should not change when a tax rule or the layout does")
                .check(invoicePackage());
    }

    @Test
    @DisplayName("InvoiceFormatter gets its numbers from InvoiceCalculator instead of copying the tax rule")
    void formatterAsksTheCalculator() {
        classes().that().haveSimpleName("InvoiceFormatter")
                .should().dependOnClassesThat().haveSimpleName("InvoiceCalculator")
                .because("one tax rule in one place means one file to edit when it changes")
                .check(invoicePackage());
    }
}
