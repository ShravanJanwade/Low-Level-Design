package loggerframework;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.BlockingQueue;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.format.Formatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.sink.AsyncSink;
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

    @Test
    @DisplayName("AsyncSink is a Sink that wraps another Sink")
    void asyncSinkIsADecorator() {
        assertTrue(Sink.class.isAssignableFrom(AsyncSink.class), "AsyncSink should implement Sink");
        boolean wraps = Arrays.stream(AsyncSink.class.getDeclaredFields()).anyMatch(field -> field.getType() == Sink.class);
        assertTrue(wraps, "AsyncSink should keep the sink it writes to in a field of type Sink, so it can wrap any sink");
    }

    @Test
    @DisplayName("AsyncSink hands lines to its thread through a BlockingQueue")
    void asyncSinkUsesABlockingQueue() {
        boolean queue = Arrays.stream(AsyncSink.class.getDeclaredFields())
                .anyMatch(field -> BlockingQueue.class.isAssignableFrom(field.getType()));
        assertTrue(queue, "AsyncSink should keep waiting lines in a BlockingQueue: it is safe across threads and waits for you");
    }

    @Test
    @DisplayName("AsyncSink keeps every field private")
    void asyncSinkFieldsArePrivate() {
        for (Field field : AsyncSink.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the sink may touch its queue, its thread and its state");
        }
    }
}
