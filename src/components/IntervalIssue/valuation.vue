<template>
  <div>
    <el-dialog :visible.sync="show" width="50%">
      <!-- 标题 -->
      <template slot="title">
        <div>
          <span style="margin-right: 30px">计价配置</span>
          <el-radio label="0" v-model="from.type">按份数</el-radio>
          <el-radio label="1" v-model="from.type">按对开张数</el-radio>
        </div>
      </template>

      <div v-show="from.type == 1">
        <div style="display: flex; flex-direction: row-reverse">
          <el-button @click="add">新增</el-button>
        </div>
        <!-- :model="from.pricingConfigDetailDtoList" -->
        <el-form>
          <el-table :data="from.pricingConfigDetailDtoList">
            <el-table-column label="正面印色" width="300">
              <template v-slot="scope">
                <div style="display: flex">
                  <el-form-item :prop="`data.${scope.$index}.frontC`" style="margin-right: 10px">
                    <el-select v-model="scope.row.frontC" multiple collapse-tags placeholder="请选择">
                      <el-option v-for="item in colours" :key="item.value" :label="item.label" :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>

                  <el-form-item :prop="`data.${scope.$index}.frontSc`">
                    <el-select v-model="scope.row.frontSc" collapse-tags multiple placeholder="请选择">
                      <el-option v-for="item in spcColors" :key="item.id" :label="item.name" :value="item.name">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="反面印色" width="300">
              <template v-slot="scope">
                <div style="display: flex">
                  <el-form-item :prop="`data.${scope.$index}.backC`" style="margin-right: 10px">
                    <el-select v-model="scope.row.backC" multiple placeholder="请选择" collapse-tags>
                      <el-option v-for="item in colours" :key="item.value" :label="item.label" :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item :prop="`data.${scope.$index}.backSc`">
                    <el-select v-model="scope.row.backSc" collapse-tags multiple placeholder="请选择">
                      <el-option v-for="item in spcColors" :key="item.id" :label="item.name" :value="item.name">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="单价">
              <template v-slot="scope">
                <el-form-item :prop="`data.${scope.$index}.price`" style="margin-bottom: 15px">
                  <el-input v-model="scope.row.price" type="number" />
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column align="right">
              <template v-slot="scope">
                <el-button type="danger" size="mini" @click="delRow(scope)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </div>

      <div v-show="from.type == 0" label="">
        <el-form>
          <el-form-item label="每份单价">
            <el-input v-model="from.price" type="number"></el-input>
          </el-form-item>
        </el-form>
      </div>

      <div style="margin-top: 10px">
        <el-button @click="confirm">确定</el-button>
        <el-button @click="show = false">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    showValuation: {
      type: Boolean,
      required: true,
    },
    // 专色
    spcColors: {
      require: true,
    },
    valuationData: {
      type: Object,
      required: true,
    },
  },
  computed: {
    show: {
      get() {
        return this.showValuation;
      },
      set(val) {
        this.$emit("update:showValuation", val);
      },
    },
  },
  watch: {
    valuationData: {
      handler(val) {
        if (val.type !== undefined) {
          val.type = val.type.toString()
          this.from = val
        } else {
          this.from = {
            type: '0',
            pricingConfigDetailDtoList: []
          }
        }
      },
      deep: true,
    },
  },
  data() {
    return {
      // 印色
      colours: [{
        label: 'C',
        value: 'C'
      },
      {
        label: 'M',
        value: 'M'
      },
      {
        label: 'Y',
        value: 'Y'
      },
      {
        label: 'K',
        value: 'K'
      }
      ],
      from: {
        type: '0',
        pricingConfigDetailDtoList: []
      },
    };
  },
  methods: {
    add() {
      if (!this.from.pricingConfigDetailDtoList) {
        this.$set(this.from, 'pricingConfigDetailDtoList', [])
      }
      this.from.pricingConfigDetailDtoList.push({});
    },
    delRow(scope) {
      this.from.pricingConfigDetailDtoList =
        this.from.pricingConfigDetailDtoList.filter(
          (item, idx) => scope.$index !== idx
        );
    },
    confirm() {
      this.$emit("valuation", this.from);
    }
  },
};
</script>

<style scoped>
</style>

