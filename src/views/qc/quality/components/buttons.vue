/* eslint-disable vue/require-default-prop */
<template>
  <div class="my-buttons">
    <el-button
      v-if="showEdit"
      v-permission="permission.edit"
      :class="{ 'pd-left': !editTxt }"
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
          @click="crud.doDelete(data)"
        >确定</el-button>
      </div>
      <el-button
        v-if="showDel"
        slot="reference"
        :class="{ 'pd-left': !delTxt }"
        :disabled="disabledDle"
        type="danger"
        icon="el-icon-delete"
        size="mini"
        @click="toDelete"
      >{{ delTxt }}</el-button>
    </el-popover>
  </div>
</template>
<script>
import CRUD, { crud } from '@crud/crud'
export default {
  mixins: [crud()],
  props: {
    data: {
      type: Object,
      required: true
    },
    permission: {
      type: Object,
      required: true
    },
    disabledEdit: {
      type: Boolean,
      default: false
    },
    disabledDle: {
      type: Boolean,
      default: false
    },
    msg: {
      type: String,
      default: '确定作废本条数据吗？'
    },
    showDel: {
      type: Boolean,
      default: true
    },
    showEdit: {
      type: Boolean,
      default: true
    },
    isTxtBtn: {
      type: Boolean,
      default: false
    },
    // eslint-disable-next-line vue/require-default-prop
    editTxt: {
      type: String
    },
    // eslint-disable-next-line vue/require-default-prop
    delTxt: {
      type: String
    }
  },
  data() {
    return {
      pop: false
    }
  },
  computed: {
    btnTxt() {
      let txt = ''
      this.isTxtBtn ? (txt = '编辑') : (txt = '')
      return txt
    },
    showIcon() {
      let icon = ''
      this.isTxtBtn ? (icon = '') : (icon = 'el-icon-edit')
      return icon
    }
  },
  methods: {
    doCancel() {
      this.pop = false
      this.crud.cancelDelete(this.data)
    },
    toDelete() {
      this.pop = true
    },
    [CRUD.HOOK.afterDelete](crud, data) {
      if (data === this.data) {
        this.pop = false
      }
    },
    onPopoverShow() {
      setTimeout(() => {
        document.addEventListener('click', this.handleDocumentClick)
      }, 0)
    },
    onPopoverHide() {
      document.removeEventListener('click', this.handleDocumentClick)
    },
    handleDocumentClick(event) {
      this.pop = false
    },
    toggleEdit(data) {
      this.$emit('toggleEdit', data)
    }
  }
}
</script>

<style lang="scss" scoped>
.my-buttons {
  display: flex;
  justify-content: center;
  ::v-deep .el-button--mini {
    padding: 7px;
    margin-right: 5px;
  }
  .haha {
    background-color: red;
    height: 100px;
    width: 100px;
  }
}
.pd-left {
  padding-left: 14px !important;
}
</style>
