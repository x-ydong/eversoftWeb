<template>
  <div>
    <el-button
      v-permission="permission.edit"
      :loading="crud.status.cu === 2"
      :disabled="disabledEdit"
      :v-if="showEdit"
      size="mini"
      type="primary"
      :icon="editIcon"
      @click="doEdit(data)"
    >
      {{ editTitle }}</el-button>
    <el-popover
      v-model="pop"
      v-permission="permission.del"
      placement="top"
      width="180"
      trigger="manual"
      @show="onPopoverShow"
      @hide="onPopoverHide"
    >
      <p>{{ delMsg }}</p>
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
        :disabled="disabledDle"
        type="danger"
        :icon="delIcon"
        size="mini"
        @click="toDelete"
      >{{ delTitle }}</el-button>
    </el-popover>
  </div>
</template>
<script>
import { afterWorkStart } from '@/api/production/mes-after'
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
    showEdit: {
      type: Boolean,
      default: true
    },
    editTitle: {
      type: String,
      default: '编辑'
    },
    editIcon: {
      type: String,
      default: 'el-icon-edit'
    },
    disabledDle: {
      type: Boolean,
      default: false
    },
    delMsg: {
      type: String,
      default: '确定删除本条数据吗？'
    },
    showDel: {
      type: Boolean,
      default: true
    },
    delIcon: {
      type: String,
      default: 'el-icon-delete'
    },
    delTitle: {
      type: String,
      default: '删除'
    }
  },
  data() {
    return {
      pop: false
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
    async doEdit(data) {
      if (!data.beginModified) {
        const res = await afterWorkStart(data.id)
        if (res.success) this.crud.refresh()
      } else {
        this.crud.toEdit(data)
      }
    }
  }
}
</script>
