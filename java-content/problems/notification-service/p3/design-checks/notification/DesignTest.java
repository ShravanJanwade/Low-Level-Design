package notification;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import notification.channel.Channel;
import notification.channel.RateLimitedChannel;
import notification.channel.RetryingChannel;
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

    @Test
    @DisplayName("RetryingChannel and RateLimitedChannel each wrap another Channel")
    void decoratorsWrapAChannel() {
        for (Class<?> wrapper : List.of(RetryingChannel.class, RateLimitedChannel.class)) {
            boolean wraps = Arrays.stream(wrapper.getDeclaredFields()).anyMatch(field -> field.getType() == Channel.class);
            assertTrue(wraps, wrapper.getSimpleName() + " should keep the Channel it wraps in a field of type Channel");
        }
    }

    @Test
    @DisplayName("nothing really waits or reads the system clock: time comes from the injected Clock and Sleeper")
    void noRealTime() {
        noClasses()
                .should().callMethod(Thread.class, "sleep", long.class)
                .orShould().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests move a ManualClock instead of waiting")
                .check(CLASSES);
    }
}
