package dailygrind.alerts;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RegistryDesignTest {
    private final JavaClasses classes =
            new ClassFileImporter().importPackagesOf(NotifierRegistry.class);

    @Test
    @DisplayName("NotifierRegistry depends on no concrete notifier class")
    void registryNamesNoNotifier() {
        noClasses()
                .that().haveSimpleName("NotifierRegistry")
                .should().dependOnClassesThat().haveSimpleName("SmsNotifier")
                .orShould().dependOnClassesThat().haveSimpleName("EmailNotifier")
                .orShould().dependOnClassesThat().haveSimpleName("PushNotifier")
                .because("channels are registered from outside, in Channels.standard()")
                .check(classes);
    }

    @Test
    @DisplayName("ReadyAlerts gets its notifiers from the registry, not from NotifierFactory")
    void alertsUseTheRegistry() {
        noClasses()
                .that().haveSimpleName("ReadyAlerts")
                .should().dependOnClassesThat().haveSimpleName("NotifierFactory")
                .because("a new channel should need no edit to ReadyAlerts")
                .check(classes);
    }

    @Test
    @DisplayName("the switch-based NotifierFactory has been deleted")
    void factoryIsGone() {
        assertThrows(
                ClassNotFoundException.class,
                () -> Class.forName("dailygrind.alerts.NotifierFactory"),
                "Delete NotifierFactory.java once nothing uses it");
    }
}
