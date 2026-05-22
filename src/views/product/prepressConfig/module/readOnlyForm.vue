<template>
  <div>
    <el-dialog
      destroy-on-close
      append-to-body
      :close-on-click-modal="true"
      :visible.sync="showDialog"
      show-close
      title="印前自动化配置方案"
      top="24vh"
      width="700px"
    >
      <el-form
        :model="form"
        size="small"
        label-width="100px"
        inline
      >
        <el-form-item label="方案名称" prop="name">
          <el-input v-model="form.name" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="陷印距离" prop="trappingDistance">
          <el-input v-model="form.trappingDistance" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="输出精度" prop="resolution">
          <el-input v-model="form.resolution" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="版材咬口" prop="plateGripper">
          <el-input v-model="form.plateGripper" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="网点形状" prop="screenDots">
          <el-input v-model="form.screenDots" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="纸张咬口" prop="paperGripper">
          <el-input v-model="form.paperGripper" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="制版曲线" prop="ripCurve">
          <el-input v-model="form.ripCurve" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="大版标记" prop="plateMarks">
          <el-input v-model="form.plateMarks" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="报告单模板" prop="markName">
          <el-input v-model="form.markName" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="拼版尺寸" prop="platev">
          <el-input v-model="form.platev" readonly style="width: 90px" />
          <span style="padding:0 2.9px;font-size:20px;vertical-align: middle;">*</span>
          <el-input v-model="form.plateh" readonly style="width: 90px" />
        </el-form-item>
        <el-form-item label="侧控条" prop="colorBar">
          <el-input v-model="form.colorBar" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="油墨色序" prop="separations">
          <el-input v-model="form.separations" readonly style="width: 200px" />
        </el-form-item>
        <el-form-item label="刀线名称" prop="cutOffLine">
          <el-input v-model="form.cutOffLine" readonly style="width: 200px" />
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import prepressConfigApi from '@/api/prepressConfig'
export default {
  data() {
    return {
      showDialog: false,
      form: {
        colorBar: '',
        cutOffLine: '',
        gmtCreate: '',
        gmtModified: '',
        id: '',
        markName: '',
        name: '',
        paperGripper: null,
        plateGripper: null,
        plateMarks: '',
        plateh: null,
        platev: null,
        resolution: '',
        ripCurve: '',
        screenDots: '',
        separations: [],
        trappingDistance: null
      }
    }
  },
  methods: {
    async getDetails(id) {
      const res = await prepressConfigApi.getDetails(id)
      if (res.success) {
        this.form = res.data.content
        this.showDialog = true
      }
    }
  }
}
</script>

<style lang="sass" scoped>

</style>
