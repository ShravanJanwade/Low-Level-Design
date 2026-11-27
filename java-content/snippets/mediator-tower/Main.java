import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static final class Tower {
        private final Deque<Plane> waiting = new ArrayDeque<>();
        private Plane onRunway;

        void requestLanding(Plane plane) {
            if (onRunway == null) {
                clear(plane);
            } else {
                waiting.addLast(plane);
            }
        }

        void landed(Plane plane) {
            if (plane != onRunway) {
                System.out.println(plane.name + " not cleared");
                return;
            }
            onRunway = null;
            Plane next = waiting.pollFirst();
            if (next != null) {
                clear(next);
            }
        }

        private void clear(Plane plane) {
            onRunway = plane;
            System.out.println(plane.name + " cleared");
        }
    }

    static final class Plane {
        private final String name;
        private final Tower tower;

        Plane(String name, Tower tower) {
            this.name = name;
            this.tower = tower;
        }

        void approach() {
            tower.requestLanding(this);
        }

        void touchDown() {
            tower.landed(this);
        }
    }

    public static void main(String[] args) {
        Tower tower = new Tower();
        Plane first = new Plane("DG1", tower);
        Plane second = new Plane("DG2", tower);
        Plane third = new Plane("DG3", tower);
        first.approach();
        second.approach();
        third.approach();
        third.touchDown();
        first.touchDown();
        second.touchDown();
    }
}
