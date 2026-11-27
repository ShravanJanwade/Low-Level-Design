package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import httprouter.middleware.Middleware;
import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Middleware for one route")
class HandlersTest {
    private static final Middleware ADMINS_ONLY = (request, next) ->
            request.header("X-Role").filter("admin"::equals).isPresent() ? next.proceed(request) : Response.of(403, "Forbidden");

    @Test
    @DisplayName("route middleware guards only its own route")
    void onlyItsRoute() {
        Router router = new Router();
        router.add(Method.GET, "/admin/users", Handlers.wrap(request -> Response.ok("admin page"), ADMINS_ONLY));
        router.add(Method.GET, "/users", request -> Response.ok("public page"));

        assertEquals(403, router.handle(Request.of(Method.GET, "/admin/users")).status());
        assertEquals(200, router.handle(Request.of(Method.GET, "/admin/users").withHeader("X-Role", "admin")).status());
        assertEquals(200, router.handle(Request.of(Method.GET, "/users")).status());
    }

    @Test
    @DisplayName("route middleware runs after routing, so it sees the path parameters")
    void seesParameters() {
        Router router = new Router();
        Middleware ownerOnly = (request, next) ->
                request.param("id").equals(request.header("X-User")) ? next.proceed(request) : Response.of(403, "Forbidden");
        router.add(Method.GET, "/users/:id/settings", Handlers.wrap(request -> Response.ok("settings"), ownerOnly));

        assertEquals(200, router.handle(Request.of(Method.GET, "/users/7/settings").withHeader("X-User", "7")).status());
        assertEquals(403, router.handle(Request.of(Method.GET, "/users/7/settings").withHeader("X-User", "8")).status());
    }
}
