package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 1")
class RouterTest {
    private final Router router = new Router();

    @Test
    @DisplayName("an exact route calls its handler")
    void exactRoute() {
        router.add(Method.GET, "/users", request -> Response.ok("all users"));

        assertEquals(Response.ok("all users"), send(Method.GET, "/users"));
    }

    @Test
    @DisplayName("a path that no route has gets 404 Not Found")
    void notFound() {
        router.add(Method.GET, "/users", request -> Response.ok("all users"));

        assertEquals(404, send(Method.GET, "/orders").status());
    }

    @Test
    @DisplayName("a path with routes only for other methods gets 405 Method Not Allowed")
    void methodNotAllowed() {
        router.add(Method.GET, "/users", request -> Response.ok("all users"));

        assertEquals(405, send(Method.DELETE, "/users").status());
    }

    @Test
    @DisplayName("each method on one path has its own handler")
    void methodsPerPath() {
        router.add(Method.GET, "/users", request -> Response.ok("list"));
        router.add(Method.POST, "/users", request -> Response.of(201, "created"));

        assertEquals("list", send(Method.GET, "/users").body());
        assertEquals(201, send(Method.POST, "/users").status());
    }

    @Test
    @DisplayName("the root path / can have a route")
    void root() {
        router.add(Method.GET, "/", request -> Response.ok("home"));

        assertEquals("home", send(Method.GET, "/").body());
    }

    @Test
    @DisplayName("a trailing slash makes no difference")
    void trailingSlash() {
        router.add(Method.GET, "/users", request -> Response.ok("all users"));

        assertEquals("all users", send(Method.GET, "/users/").body());
    }

    @Test
    @DisplayName("the same method and path cannot be registered twice")
    void duplicateRoute() {
        router.add(Method.GET, "/users", request -> Response.ok("first"));

        assertThrows(IllegalArgumentException.class, () -> router.add(Method.GET, "/users", request -> Response.ok("second")));
    }

    private Response send(Method method, String path) {
        return router.handle(Request.of(method, path));
    }
}
