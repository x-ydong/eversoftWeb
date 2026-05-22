<template>
  <div class="app-container">
    <div class="buttons">
      <el-form label-width="110px" class="formUpper" :model="formUpper" :rules="rules">
        <el-form-item label="托盘编码">
          <el-input size="mini" v-model="formUpper.code" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="托盘名字" prop="name">
          <el-input size="mini" v-model="formUpper.name" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="托盘尺寸" prop="size">
          <el-input size="mini" v-model="formUpper.size" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="托盘重量" prop="weight">
          <el-input size="mini" v-model="formUpper.weight" style="width: 150px" type="number"></el-input>
        </el-form-item>
        <el-form-item label="装盘数量限制" prop="stintNumber">
          <el-input size="mini" v-model="formUpper.stintNumber" style="width: 150px" type="number"></el-input>
        </el-form-item>
        <el-form-item label="装盘重量限制" prop="stintWeight">
          <el-input size="mini" v-model="formUpper.stintWeight" style="width: 150px" type="number"></el-input>
        </el-form-item>
        <el-form-item label="托盘类型" prop="type">
          <el-select v-model="formUpper.type" placeholder="请选择" clearable style="width: 150px">
            <el-option v-for="option in types" :key="option.key" :value="option.value" :label="option.label" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否启用托盘" prop="enable">
          <el-radio v-model="formUpper.enable" size="mini" :label="true">是</el-radio>
          <el-radio v-model="formUpper.enable" size="mini" :label="false">否</el-radio>
        </el-form-item>
      </el-form>
    </div>
    <div class="buttons">
      <template v-for="(item, index) in add.buttonList">
        <el-button style="margin-top: 5px" :key="index" :type="item.col" size="mini" @click="handleBtnClick(item.type)">
          {{ item.text }}</el-button>
      </template>
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import { addTray, getTray, getTrayTypes } from "@/api/tray/tray";

export default {
  props: {
    id: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },

  created() {
    this.getTrayTypes();
    // 初始化数据
    // bus.$on("reception", this.reception);
    // bus.$on("selectHistroyData", this.selectHistroyData);
  },
  destroyed() {
    // bus.$off("reception");
    // bus.$off("selectHistroyData");
  },
  data() {
    return {
      types: [],
      state: "SAVED",
      add: {
        buttonList: [
          {
            col: "",
            type: "save",
            text: "保存",
            status: ["SAVED"],
          },
          {
            col: "",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
        ],
      },
      formUpper: {
        code: "",
        enable: true,
        name: "",
        size: "",
        stintNumber: "",
        stintWeight: "",
        weight: "",
        type: null,
      },
      rules: {
        /*  code: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ], */
        enable: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        name: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        size: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        stintNumber: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        stintWeight: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        weight: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        type: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
      },
    };
  },
  mounted() {
    // 查看/编辑
    if (this.id) {
      this.getDetail();
    }
  },
  methods: {
    handleBtnClick(val) {
      switch (val) {
        case "save":
          this.addTray();
          break;
        case "close":
          this.$layer.close(this.layerid);
          bus.$emit("refresh");
          break;
      }
    },
    addTray() {
      let params = JSON.parse(JSON.stringify(this.formUpper));
      /* if (!params.code) {
          this.$message.warning("请输入托盘编号");
          return;
        } */
      /* if (!params.enable) {
          this.$message.warning("请选择是否启用托盘");
          return;
        } */
      if (!params.name) {
        this.$message.warning("请输入托盘名字");
        return;
      }
      if (!params.size) {
        this.$message.warning("请输入托盘尺寸");
        return;
      }
      if (!params.stintNumber) {
        this.$message.warning("请输入装盘数量限制");
        return;
      }
      if (!params.stintWeight) {
        this.$message.warning("请输入装盘重量限制");
        return;
      }
      if (!params.weight) {
        this.$message.warning("请输入托盘重量");
        return;
      }
      if (!params.type) {
        this.$message.warning("请选择托盘类型");
        return;
      }
      params.weight = Number(params.weight);
      params.stintNumber = Number(params.stintNumber);
      params.stintWeight = Number(params.stintWeight);
      addTray(params).then((res) => {
        if (res.success) {
          this.formUpper = res.data.content;
          this.$message.success("保存成功！");
        }
      });
    },
    getDetail() {
      getTray(this.id).then((res) => {
        if (res.success) this.formUpper = res.data.content;
      });
    },
    getTrayTypes() {
      getTrayTypes().then((res) => {
        if (res.success) this.types = res.data.content;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  padding: 5px;
}

.formUpper {
  display: flex;
  flex-wrap: wrap;
}

.material {
  position: absolute;
  right: 0;
  z-index: 999;
}

.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}

.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}

.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}

::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}

::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-button--warning {
  border-color: transparent;
}

::v-deep .el-table tr {
  background: #e2e0e1;
}

::v-deep .el-table th {
  background-color: #999da5;
  color: #fff;
}

::v-deep .el-table th>.cell {
  border-radius: 2px;
  // border: solid 1px rgba(0, 0, 0, 0.15);
}

::v-deep .el-table--mini th,
::v-deep .el-table--mini td {
  padding: 0;
}
</style>