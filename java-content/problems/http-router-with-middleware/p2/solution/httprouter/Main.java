package httprouter;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import httprouter.routing.Router;

/** Runs parts 1 and 2: exact routes, :parameters and a * wildcard, with exact before parameter before wildcard. */
public final class Main {
    public static void main(String[] args) {
        Router router = routes();
        send(router, Method.GET, "/users");
        send(router, Method.GET, "/users/new");
        send(router, Method.GET, "/users/42");
        send(router, Method.GET, "/users/42/posts");
        send(router, Method.GET, "/users/new/posts");
        send(router, Method.GET, "/files/reports/2026/q3.pdf");
        send(router, Method.GET, "/files");
        send(router, Method.DELETE, "/users/42");
    }

    static Router routes() {
        Router router = new Router();
        router.add(Method.GET, "/users", request -> Response.ok("all users"));
        router.add(Method.GET, "/users/new", request -> Response.ok("the new-user form"));
        router.add(Method.GET, "/users/new/edit", request -> Response.ok("edit the form"));
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));
        router.add(Method.GET, "/users/:id/posts",
                request -> Response.ok("posts of user " + request.param("id").orElseThrow()));
        router.add(Method.GET, "/files/*", request -> Response.ok("file " + request.param("*").orElseThrow()));
        return router;
    }

    static void send(Router router, Method method, String path) {
        Response response = router.handle(Request.of(method, path));
        System.out.println(method + " " + path + " -> " + response.status() + " " + response.body());
    }
}
