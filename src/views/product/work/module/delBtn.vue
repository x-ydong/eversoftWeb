<template>
  <div>
    <el-popover
      v-model="pop"
      v-permission="permission.del"
      placement="top"
      width="180"
      trigger="manual"
      @show="onPopoverShow"
      @hide="onPopoverHide"
    >
      <p>{{ msg }}</p>
      <div style="text-align: right; margin: 0">
        <el-button size="mini" type="text" @click="doCancel">取消</el-button>
        <el-button type="primary" size="mini" @click="inputReason(data)"
          >确定</el-button
        >
      </div>
      <el-button
        slot="reference"
        icon='el-icon-delete'
        :disabled="data.state === 'DELETED' || data.state === 'FINISHED'"
        class="ml-10"
        type="danger"
        size="mini"
        @click="toDelete"
        >作废</el-button
      >
    </el-popover>
  </div>
</template>

<script>
import CRUD, { crud } from "@crud/crud";
import crudWork from "@/api/production/work";
export default {
  mixins: [crud()],
  props: {
    data: {
      type: Object,
      required: true,
    },
    permission: {
      type: Object,
      required: true,
    },
    disabledEdit: {
      type: Boolean,
      default: false,
    },
    disabledDle: {
      type: Boolean,
      default: false,
    },
    msg: {
      type: String,
      default: "确定作废本条数据吗？",
    },
    showDel: {
      type: Boolean,
      default: true,
    },
    isTxtBtn: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pop: false,
    };
  },
  methods: {
    async inputReason(data) {
      let confirm = null;
      if (data.workSplitDesc === "已拆") {
        try {
          confirm = await this.$confirm(
            "已拆分子工单，请确认是否作废",
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "danger",
            }
          );
        } catch (error) {
          confirm = error;
        }
      }
      if (confirm === "cancel") return;

      this.$prompt("请输入原因", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      })
        .then((res) => {
          this.doDelete(data, res.value);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "作废取消",
          });
        });
    },

    doDelete(data, reason) {
      crudWork.cancelSheet(data.id, reason).then((res) => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.crud.refresh();
          this.$emit("doDelete");
        }
      });
    },
    doCancel() {
      this.pop = false;
      this.crud.cancelDelete(this.data);
    },
    toDelete() {
      this.pop = true;
    },

    onPopoverShow() {
      setTimeout(() => {
        document.addEventListener("click", this.handleDocumentClick);
      }, 0);
    },
    onPopoverHide() {
      document.removeEventListener("click", this.handleDocumentClick);
    },
    handleDocumentClick(event) {
      this.pop = false;
    },
  },
};
</script>

<style></style>
