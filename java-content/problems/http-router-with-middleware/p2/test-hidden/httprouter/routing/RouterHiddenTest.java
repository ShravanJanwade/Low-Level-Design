package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 1, hidden cases")
class RouterHiddenTest {
    private final Router router = new Router();

    @Test
    @DisplayName("routes that share a prefix keep their own handlers")
    void sharedPrefix() {
        router.add(Method.GET, "/users", request -> Response.ok("users"));
        router.add(Method.GET, "/users/admins", request -> Response.ok("admins"));

        assertEquals("users", send(Method.GET, "/users").body());
        assertEquals("admins", send(Method.GET, "/users/admins").body());
    }

    @Test
    @DisplayName("a path longer than every route is 404")
    void longerPath() {
        router.add(Method.GET, "/users", request -> Response.ok("users"));

        assertEquals(404, send(Method.GET, "/users/42/extra").status());
    }

    @Test
    @DisplayName("a path that is only the start of a route is 404, not 405")
    void prefixOfARoute() {
        router.add(Method.GET, "/users/admins", request -> Response.ok("admins"));

        assertEquals(404, send(Method.GET, "/users").status());
    }

    @Test
    @DisplayName("a path must start with a slash")
    void slashFirst() {
        assertThrows(IllegalArgumentException.class, () -> router.add(Method.GET, "users", request -> Response.ok("x")));
        assertThrows(IllegalArgumentException.class, () -> Request.of(Method.GET, "users"));
    }

    @Test
    @DisplayName("segments are case sensitive")
    void caseSensitive() {
        router.add(Method.GET, "/Users", request -> Response.ok("capital"));

        assertEquals(404, send(Method.GET, "/users").status());
    }

    @Test
    @DisplayName("empty segments are ignored, so //users is /users")
    void emptySegments() {
        router.add(Method.GET, "/users", request -> Response.ok("users"));

        assertEquals("users", send(Method.GET, "//users").body());
    }

    @Test
    @DisplayName("a handler's response is passed back exactly as it made it")
    void responsePassesThrough() {
        router.add(Method.PUT, "/users/admins", request -> Response.of(204, "").withHeader("X-Updated", "yes"));

        Response response = send(Method.PUT, "/users/admins");

        assertEquals(204, response.status());
        assertEquals("yes", response.header("X-Updated").orElseThrow());
    }

    @Test
    @DisplayName("a missing method, path or handler is refused")
    void nulls() {
        assertThrows(NullPointerException.class, () -> router.add(null, "/a", request -> Response.ok("x")));
        assertThrows(NullPointerException.class, () -> router.add(Method.GET, null, request -> Response.ok("x")));
        assertThrows(NullPointerException.class, () -> router.add(Method.GET, "/a", null));
        assertThrows(NullPointerException.class, () -> router.handle(null));
    }

    private Response send(Method method, String path) {
        return router.handle(Request.of(method, path));
    }
}
