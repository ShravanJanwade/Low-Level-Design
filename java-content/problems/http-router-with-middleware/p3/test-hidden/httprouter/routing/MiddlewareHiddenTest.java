package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 3: middleware, hidden cases")
class MiddlewareHiddenTest {
    private final Router router = new Router();

    @Test
    @DisplayName("an outer middleware can turn an exception from inside into a 500")
    void errorsBecome500() {
        router.add(Method.GET, "/boom", request -> {
            throw new IllegalStateException("database is down");
        });
        router.use((request, next) -> {
            try {
                return next.proceed(request);
            } catch (RuntimeException failure) {
                return Response.of(500, "Internal Server Error");
            }
        });

        assertEquals(500, router.handle(Request.of(Method.GET, "/boom")).status());
    }

    @Test
    @DisplayName("a short-circuit skips the middleware after it, but the ones before it still see the response")
    void shortCircuitInTheMiddle() {
        List<String> calls = new ArrayList<>();
        router.add(Method.GET, "/users", request -> Response.ok("users"));
        router.use((request, next) -> {
            Response response = next.proceed(request);
            calls.add("outer saw " + response.status());
            return response;
        });
        router.use((request, next) -> Response.of(429, "Too Many Requests"));
        router.use((request, next) -> {
            calls.add("inner ran");
            return next.proceed(request);
        });

        router.handle(Request.of(Method.GET, "/users"));

        assertEquals(List.of("outer saw 429"), calls);
    }

    @Test
    @DisplayName("path parameters are found after the middleware runs, so the handler still gets them")
    void parametersAfterMiddleware() {
        List<String> seen = new ArrayList<>();
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));
        router.use((request, next) -> {
            seen.add(String.valueOf(request.params()));
            return next.proceed(request);
        });

        assertEquals("user 9", router.handle(Request.of(Method.GET, "/users/9")).body());
        assertEquals(List.of("{}"), seen);
    }

    @Test
    @DisplayName("middleware added before or after a route runs for it either way")
    void orderOfSetup() {
        router.use((request, next) -> next.proceed(request).withHeader("X-Early", "yes"));
        router.add(Method.GET, "/a", request -> Response.ok("a"));
        router.use((request, next) -> next.proceed(request).withHeader("X-Late", "yes"));

        Response response = router.handle(Request.of(Method.GET, "/a"));

        assertEquals("yes", response.header("X-Early").orElseThrow());
        assertEquals("yes", response.header("X-Late").orElseThrow());
    }

    @Test
    @DisplayName("a missing middleware is refused")
    void nullMiddleware() {
        assertThrows(NullPointerException.class, () -> router.use(null));
    }
}
