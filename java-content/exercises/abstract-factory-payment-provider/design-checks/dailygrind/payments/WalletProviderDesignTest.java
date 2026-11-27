package dailygrind.payments;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class WalletProviderDesignTest {
    @Test
    @DisplayName("WalletProvider implements PaymentProvider")
    void implementsTheFactory() {
        assertTrue(
                PaymentProvider.class.isAssignableFrom(walletProviderClass()),
                "WalletProvider must implement PaymentProvider, so PaymentDesk can use it without knowing it exists");
    }

    @Test
    @DisplayName("WalletProvider hands out the wallet parts: WalletClient, WalletValidator and WalletRefunder")
    void handsOutWalletParts() {
        PaymentProvider provider = walletProvider();
        assertEquals("WalletClient", provider.client().getClass().getSimpleName(), "client() should return a WalletClient");
        assertEquals("WalletValidator", provider.validator().getClass().getSimpleName(), "validator() should return a WalletValidator");
        assertEquals("WalletRefunder", provider.refunder().getClass().getSimpleName(), "refunder() should return a WalletRefunder");
    }

    @Test
    @DisplayName("No wallet class depends on a card class, so the two families never mix")
    void familiesStayApart() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(PaymentDesk.class);
        noClasses()
                .that().haveSimpleNameStartingWith("Wallet")
                .and().haveSimpleNameNotEndingWith("Test")
                .should().dependOnClassesThat().haveSimpleNameStartingWith("Card")
                .because("each provider's parts should only work with each other")
                .check(classes);
    }

    private static Class<?> walletProviderClass() {
        try {
            return Class.forName("dailygrind.payments.WalletProvider");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named WalletProvider in the dailygrind.payments package");
        }
    }

    private static PaymentProvider walletProvider() {
        try {
            Object provider = walletProviderClass().getDeclaredConstructor().newInstance();
            if (provider instanceof PaymentProvider wallet) {
                return wallet;
            }
            return fail("WalletProvider must implement PaymentProvider");
        } catch (ReflectiveOperationException e) {
            return fail("WalletProvider needs a public constructor that takes no arguments");
        }
    }
}
