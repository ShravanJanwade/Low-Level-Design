package notification;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import notification.channel.Channel;
import notification.service.NotificationService;

@DisplayName("Design checks")
class DesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("notification");

    @Test
    @DisplayName("NotificationService knows channels only through the Channel interface")
    void serviceNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("NotificationService")
                .should().dependOnClassesThat().implement(Channel.class)
                .orShould().dependOnClassesThat().resideInAPackage("notification.provider")
                .because("Main chooses the channels and injects them, so a new channel never edits the service")
                .check(CLASSES);
    }

    @Test
    @DisplayName("NotificationService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : NotificationService.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), field.getName() + " should be private");
        }
    }
}
