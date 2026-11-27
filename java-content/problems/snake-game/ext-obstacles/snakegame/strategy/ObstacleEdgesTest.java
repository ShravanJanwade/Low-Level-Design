package snakegame.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.GameStatus;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.service.SnakeGame;

@DisplayName("ObstacleEdges")
class ObstacleEdgesTest {
    private static final Position WALL = new Position(2, 0);

    @Test
    @DisplayName("moving onto a wall inside the grid crashes the snake")
    void innerWallCrash() {
        SnakeGame game = new SnakeGame(new Grid(5, 3), new Position(0, 0),
                new ObstacleEdges(new WrapAroundEdges(), Set.of(WALL)), free -> lastFree(free), new FlatScoring());

        game.step();
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(new Position(1, 0), game.head());
    }

    @Test
    @DisplayName("food is never offered a wall cell")
    void foodAvoidsWalls() {
        List<List<Position>> offered = new ArrayList<>();
        new SnakeGame(new Grid(3, 1), new Position(0, 0),
                new ObstacleEdges(new SolidEdges(), Set.of(WALL)),
                free -> {
                    offered.add(List.copyOf(free));
                    return lastFree(free);
                },
                new FlatScoring());

        assertFalse(offered.get(0).contains(WALL));
        assertEquals(List.of(new Position(1, 0)), offered.get(0));
    }

    private static Food lastFree(List<Position> free) {
        return new Food(free.get(free.size() - 1), FoodType.APPLE);
    }
}
