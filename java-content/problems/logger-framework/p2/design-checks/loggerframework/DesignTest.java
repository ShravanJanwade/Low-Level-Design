package loggerframework;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.format.Formatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.sink.Sink;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Logger knows only the head of the chain: it never names a concrete handler or a sink")
    void loggerKnowsOnlyTheChain() {
        JavaClasses classes = new ClassFileImporter().importPackages("loggerframework");
        noClasses()
                .that().haveSimpleName("Logger")
                .should().dependOnClassesThat().haveSimpleName("LevelFilter")
                .orShould().dependOnClassesThat().haveSimpleName("SinkHandler")
                .orShould().dependOnClassesThat().resideInAPackage("loggerframework.sink..")
                .because("whoever builds the chain decides where records go, so the logger never changes when that does")
                .check(classes);
    }

    @Test
    @DisplayName("every handler keeps its fields private")
    void handlerFieldsArePrivate() {
        for (Class<?> handler : List.of(LogHandler.class, LevelFilter.class, SinkHandler.class)) {
            for (Field field : handler.getDeclaredFields()) {
                assertTrue(Modifier.isPrivate(field.getModifiers()),
                        handler.getSimpleName() + "." + field.getName() + " should be private: only the chain may relink it");
            }
        }
    }

    @Test
    @DisplayName("SinkHandler names only the Formatter and Sink interfaces, never a concrete format or sink")
    void sinkHandlerComposesInterfaces() {
        JavaClasses classes = new ClassFileImporter().importPackages("loggerframework");
        noClasses()
                .that().haveSimpleName("SinkHandler")
                .should().dependOnClassesThat().implement(Formatter.class)
                .orShould().dependOnClassesThat().implement(Sink.class)
                .because("any format can go to any sink, so a new format or a new sink is one class and no edit here")
                .check(classes);
    }
}
