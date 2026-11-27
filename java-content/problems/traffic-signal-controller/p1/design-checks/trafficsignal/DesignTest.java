package trafficsignal;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.signal.TrafficSignal;

@DisplayName("Design checks")
class DesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("trafficsignal");

    @Test
    @DisplayName("TrafficSignal keeps every field private")
    void fieldsArePrivate() {
        for (Field field : TrafficSignal.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the signal may change its own phase");
        }
    }

    @Test
    @DisplayName("time moves only through tick(): no class sleeps or reads a real clock")
    void onlyTicksMoveTime() {
        noClasses()
                .should().callMethod(Thread.class, "sleep", long.class)
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .orShould().callMethod(Instant.class, "now")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests drive the signal one tick at a time, so every run behaves the same")
                .check(CLASSES);
    }
}
