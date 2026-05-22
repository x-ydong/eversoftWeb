<template>
  <div class="model_form">
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      :title="crud.status.title"
      width="660px"
    >
      <el-form
        ref="form"
        :model="form"
        :rules="rules"
        size="small"
        label-width="80px"
      >
        <el-form-item label="名称" prop="businessType">
          <el-input v-model="form.name" style="width:200px" />
        </el-form-item>
        <el-form-item label="工艺">
          <div class="process_box">
            <el-tag v-for="(item,index) in form.lineProcessList" :key="index " class="ml-10" closable @close="handleClose(item)">{{ item.processName }}</el-tag>
            <el-button size="mini" type="primary" class="ml-10" @click="selectMouldingProcess">选择</el-button>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="crud.cancelCU">
          取消
        </el-button>
        <el-button
          :loading="crud.status.cu === 2"
          type="primary"
          @click="crud.submitCU"
        >
          确认
        </el-button>
      </div>
    </el-dialog>
    <!-- 工艺选择弹窗 -->
    <processSelector
      @finishProcessSelect="finishProcessSelect"
      v-if="processVisable"
      ref="prcstr"
      :mach-process-list="exisitProcess"
    />
  </div>

</template>

<script>
import bus from "@/utils/bus";
import { form } from '@crud/crud'
import processSelector from '@/components/processSelector'
import CRUD from '@crud/crud'
const defaultForm = {
  id: null,
  name: null,
  enabled: true,
  lineProcessList: []
}
export default {
  mixins: [form(defaultForm)],
  props: {
    detailInfo: {
      required: true,
      type: Object
    },
    modelPapers: {
      type: Array,
      required: true
    }
  },
  components: {
    processSelector
  },

  data() {
    return {
      // 将当前所在的工艺列传给工艺选择框的数据
      exisitProcess: [],
      processVisable: false,
      rules: {
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
      }
    }
  },
  mounted() {
    bus.$on('refresh', this.refresh)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    refresh() {
      this.$emit("refresh")
    },
    finishProcessSelect(list) {
      this.form.lineProcessList = [...list]
      this.processVisable = false
    },

    // 关闭成型工艺标签
    handleClose(tag) {
      this.form.lineProcessList = this.form.lineProcessList.filter(item => {
        return item.processId !== tag.processId
      })
    },

    // 选择成型工艺
    selectMouldingProcess() {
      this.exisitProcess = [...this.form.lineProcessList]
      this.processVisable = true
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog()
        this.$refs.prcstr.getProcessTypeTree()
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

.process_box{
  width:481px;border:1px solid #ddd;padding:10px;border-radius:3px
}

.tabs_content{
   padding: 0 10px;
}
.img_box{
 width: 160px;
    height: 160px;
    position: absolute;
    right: 80px;
    top: 84px;
}
</style>

<style>
 .img_box .disabledUpload .el-upload--picture-card {
  display: none !important;
}
</style>
