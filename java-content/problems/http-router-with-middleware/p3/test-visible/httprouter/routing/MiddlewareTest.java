package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import httprouter.middleware.Middleware;
import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 3: middleware")
class MiddlewareTest {
    private final Router router = new Router();
    private final List<String> calls = new ArrayList<>();

    @Test
    @DisplayName("middleware runs in the order it was added, around the handler")
    void order() {
        router.add(Method.GET, "/users", request -> {
            calls.add("handler");
            return Response.ok("users");
        });
        router.use(recording("first"));
        router.use(recording("second"));

        router.handle(Request.of(Method.GET, "/users"));

        assertEquals(List.of("first in", "second in", "handler", "second out", "first out"), calls);
    }

    @Test
    @DisplayName("a middleware can answer without calling the rest of the chain")
    void shortCircuit() {
        router.add(Method.GET, "/users", request -> {
            calls.add("handler");
            return Response.ok("users");
        });
        router.use((request, next) -> Response.of(401, "Unauthorized"));
        router.use(recording("after"));

        Response response = router.handle(Request.of(Method.GET, "/users"));

        assertEquals(401, response.status());
        assertEquals(List.of(), calls);
    }

    @Test
    @DisplayName("a middleware can change the request before the handler sees it")
    void changesTheRequest() {
        router.add(Method.GET, "/me", request -> Response.ok("hello " + request.header("X-User").orElse("nobody")));
        router.use((request, next) -> next.proceed(request.withHeader("X-User", "ana")));

        assertEquals("hello ana", router.handle(Request.of(Method.GET, "/me")).body());
    }

    @Test
    @DisplayName("a middleware can change the response on its way out")
    void changesTheResponse() {
        router.add(Method.GET, "/users", request -> Response.ok("users"));
        router.use((request, next) -> next.proceed(request).withHeader("X-Served-By", "router"));

        Response response = router.handle(Request.of(Method.GET, "/users"));

        assertEquals("users", response.body());
        assertEquals("router", response.header("X-Served-By").orElseThrow());
    }

    @Test
    @DisplayName("middleware also runs for 404 and 405 responses")
    void seesErrors() {
        router.add(Method.GET, "/users", request -> Response.ok("users"));
        router.use((request, next) -> {
            Response response = next.proceed(request);
            calls.add(request.method() + " " + request.path() + " " + response.status());
            return response;
        });

        router.handle(Request.of(Method.GET, "/nowhere"));
        router.handle(Request.of(Method.DELETE, "/users"));

        assertEquals(List.of("GET /nowhere 404", "DELETE /users 405"), calls);
    }

    @Test
    @DisplayName("with no middleware, a request goes straight to its route")
    void noMiddleware() {
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));

        assertEquals("user 3", router.handle(Request.of(Method.GET, "/users/3")).body());
    }

    private Middleware recording(String name) {
        return (request, next) -> {
            calls.add(name + " in");
            Response response = next.proceed(request);
            calls.add(name + " out");
            return response;
        };
    }
}
