<template>
  <div class="my-buttons">
    <slot />
    <el-button
      v-show="showEdit"
      v-permission="permission.edit"
      :class="{ 'pd-left': !editTxt, 'mg-left': $slots }"
      :loading="crud.status.cu === 2"
      :disabled="disabledEdit"
      size="mini"
      type="primary"
      :icon="showIcon"
      @click="toggleEdit(data)"
    >
      {{ editTxt }}
    </el-button>
    <el-popover
      v-show="showBack"
      v-model="backPop"
      v-permission="permission.unreview"
      placement="top"
      width="180"
      trigger="manual"
      @show="backPopoverShow"
      @hide="backPopoverHide"
    >
      <p>确定驳回？</p>
      <div style="text-align: right; margin: 0">
        <el-button size="mini" type="text" @click="backPop = false"
          >取消</el-button
        >
        <el-button
          :loading="backLoading"
          type="primary"
          size="mini"
          @click="toBack(data)"
          >确定</el-button
        >
      </div>
      <el-button
        slot="reference"
        :class="{ 'pd-left': !editTxt }"
        type="danger"
        icon="el-icon-document-remove"
        size="mini"
        :disabled="disabledBack"
        @click="backPop = true"
        >驳回</el-button
      >
    </el-popover>
    <el-popover
      v-model="showFinishPop"
      v-permission="permission.finish"
      placement="top"
      width="180"
      trigger="manual"
      @show="finishPopoverShow"
      @hide="finishPopoverHide"
    >
      <p>确定要完成此单?</p>
      <div style="text-align: right; margin: 0">
        <el-button size="mini" type="text" @click="showFinishPop = false"
          >取消</el-button
        >
        <el-button
          :loading="isLoading"
          type="primary"
          size="mini"
          @click="toFinish(data)"
          >确定</el-button
        >
      </div>
      <el-button
        v-if="showFinish"
        slot="reference"
        :class="{ 'pd-left': !editTxt }"
        :disabled="disabledFin"
        type="warning"
        icon="el-icon-circle-check"
        size="mini"
        @click="showFinishPop = true"
      >
        完成</el-button
      >
    </el-popover>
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
        <el-button
          :loading="crud.dataStatus[crud.getDataId(data)].delete === 2"
          type="primary"
          size="mini"
          @click="cancellation(data)"
          >确定</el-button
        >
      </div>
      <el-button
        v-if="showDel"
        slot="reference"
        :class="{ 'pd-left': !editTxt }"
        :disabled="disabledDle"
        type="danger"
        icon="el-icon-delete"
        size="mini"
        @click="toDelete"
        >{{ delTxt }}</el-button
      >
    </el-popover>
  </div>
</template>
<script>
import CRUD, { crud } from "@crud/crud";
import { outFinish } from "@/api/out/out/task";
import { rejectOut } from "@/api/out/out";
import { outTaskDel } from "@/api/out/out/index.js";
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
    disabledFin: {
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
    showEdit: {
      type: Boolean,
      default: true,
    },
    showFinish: {
      type: Boolean,
      default: true,
    },
    isTxtBtn: {
      type: Boolean,
      default: false,
    },
    // eslint-disable-next-line vue/require-default-prop
    editTxt: {
      type: String,
    },
    // eslint-disable-next-line vue/require-default-prop
    delTxt: {
      type: String,
    },
    showBack: {
      type: Boolean,
      default: true,
    },
    disabledBack: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pop: false,
      isLoading: false,
      showFinishPop: false,
      backPop: false,
      backLoading: false,
    };
  },
  computed: {
    btnTxt() {
      let txt = "";
      this.isTxtBtn ? (txt = "编辑") : (txt = "");
      return txt;
    },
    showIcon() {
      let icon = "";
      this.isTxtBtn ? (icon = "el-icon-edit") : (icon = "el-icon-view");
      return icon;
    },
  },
  methods: {
    doCancel() {
      this.pop = false;
      this.crud.cancelDelete(this.data);
    },
    toDelete() {
      this.pop = true;
    },
    async cancellation(data) {
      this.$prompt("请输入作废理由", "", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      }).then(async ({ value }) => {
        const res = await outTaskDel(data.id, value);
        if (res.success) {
          this.$message({
            message: "作废成功",
            type: "success",
          });
          this.crud.refresh();
        }
      });
    },
    async toFinish(data) {
      this.isLoading = true;
      const res = await outFinish(data.id);
      if (res.success) {
        this.crud.refresh();
      } else {
        this.showFinishPop = false;
      }
      this.isLoading = false;
    },
    [CRUD.HOOK.afterDelete](crud, data) {
      if (data === this.data) {
        this.pop = false;
      }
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
    finishPopoverShow() {
      setTimeout(() => {
        document.addEventListener("click", this.handleFinishDocumentClick);
      }, 0);
    },
    finishPopoverHide() {
      document.removeEventListener("click", this.handleFinishDocumentClick);
    },
    handleFinishDocumentClick(event) {
      this.showFinishPop = false;
    },
    backPopoverShow() {
      setTimeout(() => {
        document.addEventListener("click", this.handleBackDocumentClick);
      }, 0);
    },
    backPopoverHide() {
      document.removeEventListener("click", this.handleBackDocumentClick);
    },
    handleBackDocumentClick(event) {
      this.backPop = false;
    },
    async toBack(data) {
      this.backLoading = true;
      const res = await rejectOut(data.id);
      if (res.success) this.crud.refresh();
      this.backPop = false;
      this.backLoading = false;
    },
    async toggleEdit(data) {
      this.$emit("toggleEdit", data);
    },
  },
};
</script>

<style lang="scss" scoped>
.my-buttons {
  display: flex;
  justify-content: center;

  ::v-deep .el-button--mini {
    margin: 2px;
    padding: 7px 15px;
    border-radius: 3px;
  }
}

.pd-left {
  padding-left: 14px !important;
}

.mg-left {
  margin-left: 0;
}
</style>
