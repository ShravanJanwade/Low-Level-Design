package dailygrind.bookings;

import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** An architecture test: it fails the build as soon as a dependency points the wrong way. */
@DisplayName("Booking layers")
class LayerRulesTest {
    private static final String APP = "dailygrind.bookings";

    @Test
    @DisplayName("every dependency points from the driver toward the model")
    void layersPointOneWay() {
        JavaClasses classes = new ClassFileImporter().importPackages(APP);

        layeredArchitecture()
                .consideringOnlyDependenciesInLayers()
                .layer("Driver").definedBy(APP)
                .layer("Service").definedBy(APP + ".service..")
                .layer("Repository").definedBy(APP + ".repository..")
                .layer("Strategy").definedBy(APP + ".strategy..")
                .layer("Model").definedBy(APP + ".model..")
                .layer("Exception").definedBy(APP + ".exception..")
                .whereLayer("Driver").mayNotBeAccessedByAnyLayer()
                .whereLayer("Service").mayOnlyBeAccessedByLayers("Driver")
                .whereLayer("Repository").mayOnlyAccessLayers("Model", "Exception")
                .whereLayer("Strategy").mayOnlyAccessLayers("Model", "Exception")
                .whereLayer("Model").mayOnlyAccessLayers("Exception")
                .whereLayer("Exception").mayNotAccessAnyLayer()
                .check(classes);
    }
}
