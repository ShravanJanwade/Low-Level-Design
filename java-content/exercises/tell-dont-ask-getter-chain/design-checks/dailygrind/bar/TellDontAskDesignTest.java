package dailygrind.bar;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TellDontAskDesignTest {
    private static final List<Class<?>> PARTS = List.of(Grinder.class, BeanHopper.class, ShotCounter.class);

    @Test
    @DisplayName("Barista talks only to EspressoMachine, not to its parts")
    void baristaTalksToTheMachineOnly() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Barista.class);
        noClasses().that().haveSimpleName("Barista")
                .should().dependOnClassesThat().haveSimpleName("Grinder")
                .orShould().dependOnClassesThat().haveSimpleName("BeanHopper")
                .orShould().dependOnClassesThat().haveSimpleName("ShotCounter")
                .because("the barista should tell the machine what to do, not reach into it")
                .check(classes);
    }

    @Test
    @DisplayName("EspressoMachine does not hand out its parts")
    void machineKeepsItsParts() {
        for (Method method : EspressoMachine.class.getDeclaredMethods()) {
            boolean isPublic = Modifier.isPublic(method.getModifiers());
            assertFalse(
                    isPublic && PARTS.contains(method.getReturnType()),
                    "Remove " + method.getName() + "(): callers should ask the machine, not take its parts");
        }
    }

    @Test
    @DisplayName("The machine's parts have no setters")
    void partsHaveNoSetters() {
        for (Class<?> part : PARTS) {
            for (Method method : part.getDeclaredMethods()) {
                boolean publicSetter =
                        Modifier.isPublic(method.getModifiers()) && method.getName().startsWith("set");
                assertFalse(
                        publicSetter,
                        "Replace " + part.getSimpleName() + "." + method.getName() + " with a method that does the job, such as use or count");
            }
        }
    }
}
