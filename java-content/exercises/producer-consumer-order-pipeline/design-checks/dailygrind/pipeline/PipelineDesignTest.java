package dailygrind.pipeline;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.BlockingQueue;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PipelineDesignTest {
    @Test
    @DisplayName("OrderPipeline hands orders to its workers through a java.util.concurrent.BlockingQueue")
    void usesBlockingQueue() {
        boolean hasQueue =
                Arrays.stream(OrderPipeline.class.getDeclaredFields())
                        .anyMatch(field -> BlockingQueue.class.isAssignableFrom(field.getType()));
        assertTrue(hasQueue, "Give OrderPipeline a BlockingQueue field, such as an ArrayBlockingQueue");
    }

    @Test
    @DisplayName("OrderPipeline keeps every field private")
    void fieldsArePrivate() {
        for (Field field : OrderPipeline.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), field.getName() + " should be private");
        }
    }
}
