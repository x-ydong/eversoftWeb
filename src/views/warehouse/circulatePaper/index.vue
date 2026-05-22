<template>
  <div class="app-container">
    <el-tabs v-model="activeName">
      <el-tab-pane label="借纸单" name="borrowing"
        ><BorrowingPaper />
      </el-tab-pane>
      <el-tab-pane label="还纸单" name="Returning"
        ><ReturningPaper />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import BorrowingPaper from "./BorrowingPaper";
import ReturningPaper from "./ReturningPaper";
export default {
  name: "CirculatePaper",
  components: {
    BorrowingPaper,
    ReturningPaper,
  },
  data() {
    return {
      activeName: "borrowing",
    };
  },
};
</script>

<style lang="sass" scoped></style>
