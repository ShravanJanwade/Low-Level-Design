package ruleengine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.rule.Rule;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("RuleEngine depends only on the Rule interface, never on a kind of rule")
    void engineNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("ruleengine");
        noClasses()
                .that().haveSimpleName("RuleEngine")
                .should().dependOnClassesThat().implement(Rule.class)
                .because("any kind of rule must run in the engine without the engine changing")
                .check(classes);
    }

    @Test
    @DisplayName("RuleEngine keeps every field private")
    void fieldsArePrivate() {
        for (Field field : RuleEngine.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the engine may hold its rules");
        }
    }
}
