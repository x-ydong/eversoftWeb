<template>
  <el-dialog
    :title="title"
    append-to-body
    :visible.sync="isPreview"
    width="40%"
    class="preview-settings"
  >
    <!-- 起步价设置 -->
    <div v-if="isStartFare">
      <el-tabs value="startFare">
        <el-tab-pane label="起步价设置" name="startFare" />
      </el-tabs>
      <start-fare
        ref="preStartFareRef"
        tabName="startFare"
        :strategy="strategy"
        :isChange="2"
      />
    </div>
    <!-- 梯度设置 -->
    <div v-if="isGrads">
      <el-tabs value="thousandPrint">
        <el-tab-pane
          :label="strategy == '1' ? '千印数梯度设置' :
            strategy == '2' ? '印张价梯度设置' : '平方米梯度设置'"
          name="thousandPrint"
        />
      </el-tabs>
      <thousand-print
        ref="preThousandPrintRef"
        tabName="thousandPrint"
        :strategy="strategy"
        :isChange="2"
      />
    </div>
    <!-- 专色设置 -->
    <div v-if="isSpotColor">
      <el-tabs value="spotColor">
        <el-tab-pane label="专色设置" name="spotColor" />
      </el-tabs>
      <spot-color
        ref="preSpotColorRef"
        tabName="spotColor"
        :isChange="2"
      />
    </div>
    <!-- 联机工艺设置 -->
    <div v-if="isOnLineProcess">
      <el-tabs value="onLineProcess" >
        <el-tab-pane label="联机工艺设置" name="onLineProcess" />
      </el-tabs>
      <on-line-process
        ref="preOnLineProcessRef"
        tabName="onLineProcess"
        :strategy="strategy"
        :isChange="2"
      />
    </div>
    <!-- 其他设置 -->
    <div v-if="isOther">
      <el-tabs value="other" >
        <el-tab-pane label="其他设置" name="other"/>
      </el-tabs>
      <other
        ref="preOtherRef"
        tabName="other"
        :isChange="2"
      />
    </div>
  </el-dialog>
</template>

<script>
import OnLineProcess from './onLineProcess.vue'
import Other from './other.vue'
import SpotColor from './spotColor.vue'
import startFare from './startFare.vue'
import ThousandPrint from './thousandPrint.vue'
export default {
  components: { startFare, ThousandPrint, SpotColor, OnLineProcess, Other },
  name: 'previewSettings',
  props: {
    title: {
      type: String,
      default: '预览窗口',
    },
    strategy: {
      type: String,
      default: '1',
    },
    isStartFare: {
      type: Boolean,
      default: false,
    },
    isGrads: {
      type: Boolean,
      default: false,
    },
    isSpotColor: {
      type: Boolean,
      default: false,
    },
    isOnLineProcess: {
      type: Boolean,
      default: false,
    },
    isOther: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isPreview: false,
      startFareObj: {},
      thousandPrintObj: {},
      spotColorObj: {},
      onLineProcessObj: {},
      otherObj: {},
    }
  },
  methods: {
    init() {
      this.isPreview = true;
      this.$nextTick(() => {
        if (this.$refs.preStartFareRef) {
          this.$refs.preStartFareRef.openPreview(this.startFareObj);
        }
        if (this.$refs.preThousandPrintRef) {
          this.$refs.preThousandPrintRef.openPreview(this.thousandPrintObj);
        }
        if (this.$refs.preSpotColorRef) {
          this.$refs.preSpotColorRef.openPreview(this.spotColorObj);
        }
        if (this.$refs.preOnLineProcessRef) {
          this.$refs.preOnLineProcessRef.openPreview(this.onLineProcessObj);
        }
        if (this.$refs.preOtherRef) {
          this.$refs.preOtherRef.openPreview(this.otherObj);
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.preview-settings {
  ::v-deep .el-input--small .el-input__inner {
    padding: 0 8px;
    height: 20px;
  }
  ::v-deep .el-input__icon{
    height: 44px;
    position: relative;
    top: -13px;
    right: -9px
  }
}
</style>