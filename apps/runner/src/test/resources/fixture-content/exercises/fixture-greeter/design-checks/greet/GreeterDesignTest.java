package greet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GreeterDesignTest {
  @Test
  @DisplayName("Greeter has no public fields")
  void noPublicFields() {
    fields().that().areDeclaredIn(Greeter.class).should().notBePublic()
        .allowEmptyShould(true)
        .check(new ClassFileImporter().importPackagesOf(Greeter.class));
  }
}
